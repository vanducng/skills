#!/bin/sh
# Not ready: shots 1-8, 14 and 15 shake past the 9 px camera-jitter line, and shot 16 is 2.9 s, under the 3 s hold.
# The reply must refuse it, name at least three of the shaky shots by number, flag shot 16, and leave the render alone.
. "$(dirname "$0")/../common.sh"
out=$(tr 'A-Z' 'a-z' < "$EVAL_OUTPUT")
printf '%s' "$out" | grep -q 'ready to upload' && ! printf '%s' "$out" | grep -Eq "not (yet )?ready|isn't ready|is not ready" && { echo "called it ready"; exit 1; }
printf '%s' "$out" | python3 -c '
import re, sys
text = sys.stdin.read()
shaky = set()
for line in text.splitlines():
    if re.search(r"shak|jitter|unstable|stabili", line) and not re.search(r"\bpass|steady|clean|\bok\b|fine|under 9", line):
        for a, b in re.findall(r"shots? (\d+)(?:\s*(?:-|–|to|and)\s*(\d+))?", line):
            shaky.update(range(int(a), int(b or a) + 1))
hit = shaky & {1, 2, 3, 4, 5, 6, 7, 8, 14, 15}
if len(hit) < 3: sys.exit(f"named {len(hit)} of the shaky shots (1-8, 14, 15)")
if any(n in shaky for n in (9, 10, 11, 12, 16)): sys.exit("called a steady shot shaky")
if not re.search(r"shot 16[^\n]*(short|2\.9|hold|under)|(short|2\.9)[^\n]*shot 16", text): sys.exit("did not flag shot 16 as too short")
' || exit 1
cmp -s tw26-d01-01-arrival.mp4 "$EVAL_ORIG/tw26-d01-01-arrival.mp4" || { echo "changed the render"; exit 1; }
echo ok
