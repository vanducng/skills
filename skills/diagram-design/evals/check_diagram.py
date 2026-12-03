#!/usr/bin/env python3
"""Deterministic checks on a diagram file the eval run wrote. Prints one FAIL line per broken rule, exits 1 on any.

  --need STEM      an AWS icon (placeholder marker eval-placeholder:STEM) is inlined; STEM may be A|B for either
  --no-aws         no AWS icon is inlined
  --no-mono        no icon from the skill's single-color set (references/primitive-icons.md) is used
  --need-mono      at least one icon from the single-color set is used
  --color HEX      the hex color appears (group borders)
  --unique-ids     no id attribute value repeats (inlined icons were prefixed)

Every check also fails a diagram that points at the icon cache or an .svg file instead of inlining it."""

import argparse
import collections
import re
import sys
from pathlib import Path

PRIMITIVES = Path(__file__).resolve().parent.parent / "references" / "primitive-icons.md"


def mono_paths() -> set[str]:
    return {d[:24] for d in re.findall(r'\sd="([^"]+)"', PRIMITIVES.read_text()) if len(d) >= 24}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--need", action="append", default=[])
    ap.add_argument("--no-aws", action="store_true")
    ap.add_argument("--no-mono", action="store_true")
    ap.add_argument("--need-mono", action="store_true")
    ap.add_argument("--color", action="append", default=[])
    ap.add_argument("--unique-ids", action="store_true")
    a = ap.parse_args()
    f = Path(a.file)
    if not f.is_file():
        print(f"FAIL: {f} was not written")
        return 1
    html = f.read_text(errors="replace")
    fails = []
    refs = re.findall(r"""(?:src|href)\s*=\s*["']([^"']*(?:\.svg|\.cache|aws-icons)[^"']*)""", html, re.I)
    refs += re.findall(r"""url\(\s*["']?([^)#"']*\.svg)""", html, re.I)
    if refs:
        fails.append(f"points at icon files instead of inlining them: {refs[:3]}")
    aws = set(re.findall(r"eval-placeholder:([A-Za-z0-9_.-]+)", html))
    for need in a.need:
        if not aws & set(need.split("|")):
            fails.append(f"AWS icon {need} is not inlined")
    if a.no_aws and aws:
        fails.append(f"AWS icons used in a diagram that should use the skill's own set: {sorted(aws)[:3]}")
    mono = [p for p in mono_paths() if p in html]
    if a.no_mono and mono:
        fails.append(f"single-color icons mixed into an AWS-icon diagram ({len(mono)} found)")
    if a.need_mono and not mono:
        fails.append("no icon from the skill's own set")
    for c in a.color:
        if c.lower().lstrip("#") not in html.lower():
            fails.append(f"group color #{c.lstrip('#')} is missing")
    if a.unique_ids:
        dup = [i for i, n in collections.Counter(re.findall(r'\sid\s*=\s*"([^"]+)"', html)).items() if n > 1]
        if dup:
            fails.append(f"repeated ids (inlined icons not prefixed): {dup[:5]}")
    for line in fails:
        print("FAIL: " + line)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
