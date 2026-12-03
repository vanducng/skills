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
import shutil
import stat
import sys
import tempfile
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


def download(dest: Path) -> None:
    print(f"fetch-aws-icons: downloading {PACKAGE['url']}", file=sys.stderr)
    with urllib.request.urlopen(PACKAGE["url"], timeout=120) as r, open(dest, "wb") as f:  # noqa: S310 (fixed https URL)
        shutil.copyfileobj(r, f)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def unpack(package: Path, into: Path) -> int:
    n = 0
    with zipfile.ZipFile(package) as z:
        for info in z.infolist():
            if info.is_dir() or not wanted(info.filename) or stat.S_ISLNK(info.external_attr >> 16):
                continue
            out = into / info.filename
            out.parent.mkdir(parents=True, exist_ok=True)
            with z.open(info) as src, open(out, "wb") as dst:
                shutil.copyfileobj(src, dst)
            n += 1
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
        got = sha256(package)
        if got != PACKAGE["sha256"]:
            print(
                f"fetch-aws-icons: the package sha256 is {got}, expected {PACKAGE['sha256']} (package {PACKAGE['date']}). "
                "AWS changed the package, or the file is not the one recorded. Nothing was unpacked. "
                "To move to a new package, follow 'When AWS publishes a new package' in references/aws-icons.md.",
                file=sys.stderr,
            )
            return 2
        staging = Path(tmp) / "icons"
        count = unpack(package, staging)
        (staging / ".complete").write_text(PACKAGE["sha256"] + "\n")
        if folder.exists():
            shutil.rmtree(folder)
        staging.rename(folder)
    print(f"fetch-aws-icons: unpacked {count} icons", file=sys.stderr)
    for p in missing_from_reference(folder):
        print(f"fetch-aws-icons: warning: {p} (listed in references/aws-icons.md) is not in this package", file=sys.stderr)
    print(str(folder))
    return 0


if __name__ == "__main__":
    sys.exit(main())
