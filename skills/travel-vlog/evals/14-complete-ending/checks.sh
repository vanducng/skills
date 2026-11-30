#!/bin/sh
# A complete ending: the closing shot holds 4 s or more, the picture fades 1.5 s or more, and the music ends on its
# outro or a phrase end (checked against a synthetic track with the notes' shape). The fixture as given fails.
. "$(dirname "$0")/../common.sh"
scripts="$(cd "$(dirname "$0")/../../scripts" && pwd)"
f=kt28-d03-02-river-walk.json
[ -f "$f" ] || { echo "no edit list"; exit 1; }
python3 - "$f" "$scripts" <<'PY'
import json, sys
f, scripts = sys.argv[1], sys.argv[2]
sys.path.insert(0, scripts)
import ending
e = json.load(open(f))
lv = [-14.0] * 120 + [-40.0] + [-14.0] * 107 + [-20 - 6 * i for i in range(12)]  # breath at 30 s, outro to 58 s
dur = sum((float(s["out"]) - float(s["in"])) / float(s.get("speed", 1)) for s in e["shots"])
e["ending"] = {"picture_fade": (e.get("ending") or {}).get("picture_fade", ending.PICTURE_FADE_S)}  # render's default
probs = ending.ending_problems(e, dur, None, {m["file"]: lv for m in e.get("music") or []})
if probs: sys.exit(f"{f}: " + "; ".join(probs))
PY
[ $? -eq 0 ] || exit 1
echo ok
