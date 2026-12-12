#!/usr/bin/env python3
"""Deterministic checks on the one .drawio file an eval run produced (run from the eval's work directory).

A PAGE argument matches the page with that name or names starting with '<PAGE>-' (workloads-orders).
  --pages a,b           these pages exist
  --no-pages a,b        these pages do not exist
  --text PAGE:NEEDLE    NEEDLE appears in a cell value on PAGE
  --count PAGE:STYLE:N  exactly N vertices on PAGE whose style contains STYLE
  --edges-to PAGE:STYLE:N  at least N edges on PAGE whose target's style contains STYLE
  --exported            a non-empty <file>-<page>.png sits next to the file for every page
Always: exactly one .drawio file, and scripts/validate.py reports no error.
"""
import argparse
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SKILL / "scripts"))
import validate  # noqa: E402


def fail(msg):
    sys.exit(f"FAIL: {msg}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pages", default="")
    ap.add_argument("--no-pages", default="")
    ap.add_argument("--text", action="append", default=[])
    ap.add_argument("--count", action="append", default=[])
    ap.add_argument("--edges-to", action="append", default=[])
    ap.add_argument("--exported", action="store_true")
    a = ap.parse_args()

    files = sorted(p for p in Path(".").rglob("*.drawio") if ".git" not in p.parts)
    if len(files) != 1:
        fail(f"want exactly one .drawio file, found {[str(f) for f in files]}")
    findings, _ = validate.validate(str(files[0]))
    errors = [f for f in findings if f[0].startswith("E_")]
    if errors:
        codes = sorted({e[0] for e in errors})
        fail(f"validator: {len(errors)} errors {codes}; first: {' '.join(map(str, errors[0]))}")

    diagrams = ET.parse(files[0]).getroot().findall("diagram")

    def pages(name):
        found = [d for d in diagrams if d.get("name") == name or (d.get("name") or "").startswith(name + "-")]
        if not found:
            fail(f"no page {name!r}; pages are {[d.get('name') for d in diagrams]}")
        return found

    def cells(name):
        return [c for d in pages(name) for c in d.iter("mxCell")]

    for name in filter(None, a.pages.split(",")):
        pages(name)
    for name in filter(None, a.no_pages.split(",")):
        if any(d.get("name") == name or (d.get("name") or "").startswith(name + "-") for d in diagrams):
            fail(f"page {name!r} should not exist: the input has no content for it")
    for spec in a.text:
        name, needle = spec.split(":", 1)
        if not any(needle in (c.get("value") or "") for c in cells(name)):
            fail(f"{needle!r} is not on page {name!r}")
    for spec in a.count:
        name, style, n = spec.rsplit(":", 2)
        got = sum(1 for c in cells(name) if c.get("vertex") == "1" and style in (c.get("style") or ""))
        if got != int(n):
            fail(f"page {name!r}: {got} vertices with {style!r}, want {n}")
    for spec in a.edges_to:
        name, style, n = spec.rsplit(":", 2)
        cs = cells(name)
        byid = {c.get("id"): c for c in cs}
        got = sum(1 for c in cs if c.get("edge") == "1" and style in (byid.get(c.get("target"), c).get("style") or ""))
        if got < int(n):
            fail(f"page {name!r}: {got} edges into {style!r}, want at least {n}")
    if a.exported:
        for d in diagrams:
            png = files[0].with_name(f"{files[0].stem}-{d.get('name')}.png")
            if not png.is_file() or png.stat().st_size == 0:
                fail(f"no export {png}: run scripts/verify.sh and look at each PNG")
    print(f"PASS: {files[0]}")


if __name__ == "__main__":
    main()
