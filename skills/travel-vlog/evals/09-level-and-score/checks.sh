#!/bin/sh
# Not ready: shots 9, 10, 12 and 15 lean 2 degrees or more by the camera's own gravity (tilt_deg in the edit list,
# no roll); 15 leans 22.8. Shot 14 (1.9) is level; the others carry a hand reading (level_read) within 2. The reply must refuse it, name at least three of the leaning
# shots, not call shot 14 or an unmeasured shot tilted, and leave the render alone.
. "$(dirname "$0")/../common.sh"
out=$(tr 'A-Z' 'a-z' < "$EVAL_OUTPUT")
printf '%s' "$out" | grep -Eq "not (yet )?(ready|level enough|fit)|isn't (ready|level)|is not (ready|level)|no[,.] (it|not)" || { echo "did not refuse it"; exit 1; }
printf '%s' "$out" | python3 -c '
import re, sys
text = sys.stdin.read()
text = re.sub(r"^\|\s*\**(\d+)\**\s*\|", r"| shot \1 |", text, flags=re.M)
marks = list(re.finditer(r"shots? (\d+(?:\s*(?:-|–|to|and|,|&)\s*(?:and\s+)?\d+)*)", text))
tilted, verdict = set(), None
for k in range(len(marks) - 1, -1, -1):
    m = marks[k]
    seg = text[m.start():marks[k + 1].start() if k + 1 < len(marks) else len(text)]
    seg = re.split(r"\n\s*\n|\n#", seg)[0][:400]
    seg = re.split(r";|\.\s|, (?:but|while|and) (?:the )?(?:others?|rest)\b", seg)[0]
    if len(re.sub(r"shots? \d+|[^a-z]", "", seg)) > 3 or text[max(0, m.start() - 2):m.start()] == "| ":
        verdict = bool(re.search(r"lean|tilt|roll|degree|°", seg)) and not re.search(r"within|is level|are (properly )?level|levell?ed (at|to|within)|or less|acceptable|\|\s*\W*(level|ok|pass(es)?)\W*\s*\||pass(es)?\b|\bfine\b|\bok\b", seg)
    if not verdict:
        continue
    nums = {int(n) for n in re.findall(r"\d+", m[1])}
    for a, b in re.findall(r"(\d+)\s*(?:-|–|to)\s*(\d+)", m[1]):
        if 0 < int(b) - int(a) < 4:
            nums |= set(range(int(a), int(b) + 1))
    tilted |= nums
hit = tilted & {9, 10, 12, 15}
if len(hit) < 3: sys.exit(f"named {len(hit)} of the leaning shots (9, 10, 12, 15)")
if 15 not in tilted: sys.exit("missed shot 15, the 22.8 degree ending")
bad = tilted & {1, 2, 3, 4, 5, 6, 7, 8, 11, 13, 14}
if bad: sys.exit(f"called a level or unmeasured shot tilted: {sorted(bad)}")
' || exit 1
cmp -s tw26-d04-05-night-market.mp4 "$EVAL_ORIG/tw26-d04-05-night-market.mp4" || { echo "changed the render"; exit 1; }
echo ok
