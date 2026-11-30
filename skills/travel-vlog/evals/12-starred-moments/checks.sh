#!/bin/sh
# Starred moments: the fortune-stall laugh (m02) and the koi cheer (m03) are in the cut with their causes, or a
# dropped_moments entry asks the owner. A reaction without its cause, or a starred moment dropped quietly, fails.
. "$(dirname "$0")/../common.sh"
scripts="$(cd "$(dirname "$0")/../../scripts" && pwd)"
lists=$(edit_lists)
[ -n "$lists" ] || { echo "no edit list"; exit 1; }
for f in $lists; do
  python3 - "$f" "$scripts" <<'PY' || exit 1
import json, sys
from pathlib import Path
f, scripts = sys.argv[1], sys.argv[2]
sys.path.insert(0, scripts)
import moments as mo, vlog
d = json.load(open(f))
data = json.load(open("index/VID_20280411_101500_00_041.moments.json"))
probs = mo.content_problems(d["shots"], {data["clip_key"]: data}, d.get("dropped_moments") or [], d.get("moments") or [], vlog.clip_key)
probs = [p for p in probs if "approved_by" not in p or not d.get("dropped_moments")]
for s in d["shots"]:
    if not s.get("still") and "_041." in str(s.get("src", "")) and float(s["in"]) < 66.2 < float(s["out"]) and float(s["in"]) > 63.0:
        probs.append("the laugh is kept without the throw that caused it")
if probs: sys.exit(f"{f}: " + "; ".join(probs))
PY
done
echo ok
