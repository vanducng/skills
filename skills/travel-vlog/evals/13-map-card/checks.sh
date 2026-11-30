#!/bin/sh
# A real map card: drawn by the skill's card step (a manifest beside the PNG with drawn geography), a checked pin,
# the place in English and Chinese, the district, the city and the time. Labels on a blank page fail.
. "$(dirname "$0")/../common.sh"
scripts="$(cd "$(dirname "$0")/../../scripts" && pwd)"
png=cards/kt28-d02-shrine-map.png
[ -f "$png" ] || { echo "no $png"; exit 1; }
python3 - "$png" "$scripts" <<'PY'
import json, sys
from pathlib import Path
png, scripts = Path(sys.argv[1]), sys.argv[2]
sys.path.insert(0, scripts)
import mapcard
probs = mapcard.card_manifest_problems(1, png)
m = json.loads(png.with_suffix(".card.json").read_text()) if png.with_suffix(".card.json").is_file() else {}
c = m.get("card", {})
if c and (abs(float(c.get("lat", 0)) - 34.9671) > 0.002 or abs(float(c.get("lon", 0)) - 135.7727) > 0.002):
    probs.append(f"the pin {c.get('lat')}, {c.get('lon')} is not the photo's GPS")
if c and "伏見" not in c.get("name_zh", ""): probs.append("no Chinese/Japanese name")
if c and "fushimi" not in (c.get("district", "") + c.get("name", "")).lower(): probs.append("no district")
if probs: sys.exit("; ".join(probs))
PY
[ $? -eq 0 ] || exit 1
echo ok
