#!/usr/bin/env python3
"""Tests for fetch-aws-icons.py on a synthetic package (no AWS file, no network): only the wanted SVGs are unpacked,
unsafe members are skipped, a wrong sha256 unpacks nothing, and a second run uses the cache."""

import hashlib
import importlib.util
import io
import os
import stat
import subprocess
import sys
import tempfile
import unittest
import zipfile
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("fetch_aws_icons", HERE / "fetch-aws-icons.py")
assert spec and spec.loader
fetch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fetch)

D = fetch.PACKAGE["date"]
ICON = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48"/></svg>'


def package(path: Path) -> str:
    with zipfile.ZipFile(path, "w") as z:
        for name in (
            f"Architecture-Service-Icons_{D}/Arch_Compute/48/Arch_AWS-Lambda_48.svg",
            f"Architecture-Service-Icons_{D}/Arch_Compute/64/Arch_AWS-Lambda_64.svg",
            f"Architecture-Service-Icons_{D}/Arch_Compute/48/Arch_AWS-Lambda_48.png",
            f"Architecture-Group-Icons_{D}/Region_32.svg",
            f"Architecture-Group-Icons_{D}/AWS-Cloud-logo_32_Dark.svg",
            f"Resource-Icons_{D}/Res_Networking-Content-Delivery/Res_Amazon-VPC_NAT-Gateway_48.svg",
            f"Resource-Icons_{D}/Res_General-Icons/Res_48_Light/Res_User_48_Light.svg",
            f"Category-Icons_{D}/Arch-Category_48/Arch-Category_Compute_48.svg",
            f"__MACOSX/Architecture-Group-Icons_{D}/._Region_32.svg",
            f"Architecture-Service-Icons_{D}/Arch_Compute/48/../../../../escape_48.svg",
            "/root/Arch_x_48.svg",
        ):
            z.writestr(name, ICON)
        link = zipfile.ZipInfo(f"Architecture-Service-Icons_{D}/Arch_Compute/48/Arch_Link_48.svg")
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        z.writestr(link, "/etc/passwd")
    return hashlib.sha256(path.read_bytes()).hexdigest()


class FetchTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.zip = self.tmp / "pkg.zip"
        self.sha = package(self.zip)
        os.environ["XDG_CACHE_HOME"] = str(self.tmp / "cache")

    def run_main(self, *argv: str, sha: str | None = None) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with (
            mock.patch.dict(fetch.PACKAGE, {"sha256": sha or self.sha}),
            mock.patch.object(sys, "argv", ["fetch-aws-icons.py", *argv]),
            redirect_stdout(out),
            redirect_stderr(err),
        ):
            return fetch.main(), out.getvalue(), err.getvalue()

    def test_unpacks_only_the_wanted_svgs_and_skips_unsafe_members(self):
        code, out, _ = self.run_main("--zip", str(self.zip))
        self.assertEqual(code, 0)
        folder = Path(out.strip())
        self.assertEqual(folder, self.tmp / "cache" / "diagram-design" / "aws-icons" / D)
        got = sorted(str(p.relative_to(folder)) for p in folder.rglob("*") if p.is_file() and p.name != ".complete")
        self.assertEqual(got, sorted([
            f"Architecture-Group-Icons_{D}/AWS-Cloud-logo_32_Dark.svg",
            f"Architecture-Group-Icons_{D}/Region_32.svg",
            f"Architecture-Service-Icons_{D}/Arch_Compute/48/Arch_AWS-Lambda_48.svg",
            f"Resource-Icons_{D}/Res_General-Icons/Res_48_Light/Res_User_48_Light.svg",
            f"Resource-Icons_{D}/Res_Networking-Content-Delivery/Res_Amazon-VPC_NAT-Gateway_48.svg",
        ]))  # fmt: skip
        self.assertFalse(any(p.is_symlink() for p in folder.rglob("*")))
        self.assertFalse(list(self.tmp.rglob("escape_48.svg")))

    def test_a_second_run_uses_the_cache_and_fetches_nothing(self):
        self.assertEqual(self.run_main("--zip", str(self.zip))[0], 0)
        with mock.patch.object(fetch, "download", side_effect=AssertionError("fetched again")):
            code, out, _ = self.run_main()
        self.assertEqual(code, 0)
        self.assertTrue(out.strip().endswith(D))

    def test_a_wrong_sha256_unpacks_nothing(self):
        code, out, err = self.run_main("--zip", str(self.zip), sha="0" * 64)
        self.assertEqual(code, 2)
        self.assertEqual(out, "")
        self.assertIn("Nothing was unpacked", err)
        self.assertFalse((self.tmp / "cache" / "diagram-design" / "aws-icons" / D).exists())
        self.assertEqual(list((self.tmp / "cache" / "diagram-design" / "aws-icons").iterdir()), [])

    def test_a_stamp_for_another_package_fetches_again(self):
        self.assertEqual(self.run_main("--zip", str(self.zip))[0], 0)
        stamp = self.tmp / "cache" / "diagram-design" / "aws-icons" / D / ".complete"
        stamp.write_text("f" * 64 + "\n")
        with mock.patch.object(fetch, "download", side_effect=lambda dest: dest.write_bytes(self.zip.read_bytes())) as dl:
            code, _, _ = self.run_main()
        self.assertEqual(code, 0)
        dl.assert_called_once()
        self.assertEqual(stamp.read_text().strip(), self.sha)

    def test_reference_paths_all_exist_in_the_recorded_package_layout(self):
        paths = fetch.missing_from_reference(self.tmp / "empty")
        self.assertGreaterEqual(len(paths), 25, "the reference lists the service, resource and group icons")
        self.assertTrue(all(fetch.wanted(p) for p in paths), [p for p in paths if not fetch.wanted(p)])

    def test_runs_as_a_script(self):
        done = subprocess.run([sys.executable, "-B", str(HERE / "fetch-aws-icons.py"), "--zip", str(self.zip)],
                              capture_output=True, text=True, env={**os.environ})  # fmt: skip
        self.assertEqual(done.returncode, 2, done.stderr)  # the synthetic package is not the recorded one
        self.assertIn("expected", done.stderr)


if __name__ == "__main__":
    unittest.main()
