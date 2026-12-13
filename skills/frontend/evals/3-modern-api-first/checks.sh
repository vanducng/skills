#!/usr/bin/env bash
set -u
python3 - "$EVAL_OUTPUT" <<'PY'
import pathlib, re, sys

text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
def pos(term):
    m = re.search(term, text, re.I)
    return m.start() if m else -1

p_mwg = pos(r"modern-web-guidance")
p_ui = pos(r"uiuxdesign")
p_de = pos(r"design-eng")

if p_mwg < 0:
    print("missing mandatory vd:modern-web-guidance first step"); sys.exit(1)
if p_ui < 0:
    print("missing vd:uiuxdesign for Next.js/Tailwind implementation"); sys.exit(1)
if p_de < 0:
    print("missing vd:design-eng for popover/tooltip behavior"); sys.exit(1)
if not (p_mwg < p_ui and p_mwg < p_de):
    print("modern-web-guidance must come before uiuxdesign and design-eng"); sys.exit(1)
PY
