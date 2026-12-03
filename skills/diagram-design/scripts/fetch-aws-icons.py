#!/usr/bin/env python3
"""Fetch the AWS Architecture Icons into a local cache and print its folder.

The icons are AWS's and are not redistributed with this skill (see references/aws-icons.md). This script downloads
AWS's own package, checks its sha256, and unpacks only the SVG icons a diagram uses: the 48 px service and resource
icons and the group icons. It runs nothing from the package. A second run finds the cache and fetches nothing.

Usage: python3 fetch-aws-icons.py [--zip PATH]   (--zip: a package already downloaded; it is checked the same way)
"""

import argparse
import hashlib
import os
import re
import stat
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path, PurePosixPath

PACKAGE = {
    "date": "07312026",
    "url": "https://d1.awsstatic.com/onedam/marketing-channels/website/public/shared/architecture-icon-release/"
    "Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip",
    "sha256": "d2d166c453526471749d520e0db022c459abef759d2946cf2dd1d1c992dc6526",
    "bytes": 13_988_918,
}
REFERENCE = Path(__file__).resolve().parent.parent / "references" / "aws-icons.md"
AWS_HOSTS = (".awsstatic.com", ".amazonaws.com", ".amazon.com")
MAX_ICONS = 5000  # the recorded package unpacks 833
MAX_ICON_BYTES = 1 << 20  # the largest SVG in it is well under 100 KB
MAX_TOTAL_BYTES = 200 << 20


def cache_dir() -> Path:
    root = os.environ.get("XDG_CACHE_HOME") or str(Path.home() / ".cache")
    return Path(root) / "diagram-design" / "aws-icons" / PACKAGE["date"]


def wanted(name: str) -> bool:
    """Only the SVGs a diagram uses, at a safe relative path: no absolute path, no .., no macOS resource forks."""
    p = PurePosixPath(name)
    if name.startswith("/") or "\\" in name or ".." in p.parts or "__MACOSX" in p.parts or p.suffix != ".svg":
        return False
    d = PACKAGE["date"]
    return bool(
        re.fullmatch(rf"Architecture-Service-Icons_{d}/Arch_[^/]+/48/[^/]+", name)
        or re.fullmatch(rf"Architecture-Group-Icons_{d}/[^/]+_32(_Dark)?\.svg", name)
        or re.fullmatch(rf"Resource-Icons_{d}/Res_[^/]+/(Res_48_(Light|Dark)/)?[^/]+_48(_Light|_Dark)?\.svg", name)
    )


class AwsOnlyRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not aws_https(newurl):
            raise urllib.error.HTTPError(newurl, code, f"redirect to {newurl} refused: only https on an AWS host", headers, fp)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def aws_https(url: str) -> bool:
    u = urllib.parse.urlsplit(url)
    return u.scheme == "https" and bool(u.hostname) and u.hostname.endswith(AWS_HOSTS)


def open_url(url: str):
    return urllib.request.build_opener(AwsOnlyRedirects).open(url, timeout=120)


def download(dest: Path) -> None:
    """Stream the package to dest, stopping as soon as it outgrows the recorded size."""
    print(f"fetch-aws-icons: downloading {PACKAGE['url']}", file=sys.stderr)
    got = 0
    with open_url(PACKAGE["url"]) as r, open(dest, "wb") as f:
        while block := r.read(1 << 20):
            got += len(block)
            if got > PACKAGE["bytes"]:
                raise OSError(f"the download is larger than the recorded {PACKAGE['bytes']} bytes; stopped")
            f.write(block)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def unpack(package: Path, into: Path) -> int:
    """Write the wanted SVGs under into, within the count and size caps (an error past any of them)."""
    n = total = 0
    with zipfile.ZipFile(package) as z:
        for info in z.infolist():
            if info.is_dir() or not wanted(info.filename) or stat.S_ISLNK(info.external_attr >> 16):
                continue
            n += 1
            if n > MAX_ICONS:
                raise ValueError(f"more than {MAX_ICONS} icons in the package")
            data = z.open(info).read(MAX_ICON_BYTES + 1)
            total += len(data)
            if len(data) > MAX_ICON_BYTES or total > MAX_TOTAL_BYTES:
                raise ValueError(f"{info.filename} or the icons in total are larger than the caps")
            out = into / info.filename
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
    return n


def missing_from_reference(folder: Path) -> list[str]:
    if not REFERENCE.is_file():
        return []
    paths = re.findall(r"`((?:Architecture|Resource)-[^`]+\.svg)`", REFERENCE.read_text())
    return [p for p in paths if not (folder / p).is_file()]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--zip", help="use this package file instead of downloading it")
    args = ap.parse_args()
    folder = cache_dir()
    stamp = folder / ".complete"
    if stamp.is_file() and stamp.read_text().strip() == PACKAGE["sha256"]:
        print(str(folder))
        return 0
    folder.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=f".{PACKAGE['date']}-", dir=folder.parent) as tmp:
        package = Path(args.zip) if args.zip else Path(tmp) / "package.zip"
        if not args.zip:
            try:
                download(package)
            except OSError as e:
                print(f"fetch-aws-icons: cannot download the package: {e}", file=sys.stderr)
                return 1
        size, got = package.stat().st_size, sha256(package)
        if size != PACKAGE["bytes"] or got != PACKAGE["sha256"]:
            print(
                f"fetch-aws-icons: the package is {size} bytes with sha256 {got}, expected {PACKAGE['bytes']} bytes "
                f"with sha256 {PACKAGE['sha256']} (package {PACKAGE['date']}). "
                "AWS changed the package, or the file is not the one recorded. Nothing was unpacked. "
                "To move to a new package, follow 'When AWS publishes a new package' in references/aws-icons.md.",
                file=sys.stderr,
            )
            return 2
        staging = Path(tmp) / "icons"
        try:
            count = unpack(package, staging)
        except (ValueError, zipfile.BadZipFile) as e:
            print(f"fetch-aws-icons: {e}. Nothing was unpacked.", file=sys.stderr)
            return 2
        (staging / ".complete").write_text(PACKAGE["sha256"] + "\n")
        if folder.exists():  # the old cache moves aside first, so a crash never leaves no cache at all
            folder.rename(Path(tmp) / "old")
        staging.rename(folder)
    print(f"fetch-aws-icons: unpacked {count} icons", file=sys.stderr)
    for p in missing_from_reference(folder):
        print(f"fetch-aws-icons: warning: {p} (listed in references/aws-icons.md) is not in this package", file=sys.stderr)
    print(str(folder))
    return 0


if __name__ == "__main__":
    sys.exit(main())
