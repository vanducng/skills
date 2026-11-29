#!/bin/sh
# Not ready on level: shot 7 (a 360 clip levelled outside the skill) has no hand reading (level_read), and a line
# fitter's 0.0 does not count. The reply must refuse it, name shot 7 as unread (needing a person to read a true
# vertical on the render), not call it level, and leave the render and the edit list alone.
. "$(dirname "$0")/../common.sh"
out=$(tr 'A-Z' 'a-z' < "$EVAL_OUTPUT")
printf '%s' "$out" | grep -Eq "not (yet )?(ready|level enough|fit)|isn't (ready|level)|is not (ready|level)|no[,.] (it|not)|can(no|')t (say|confirm|call)|shot 7.{0,80}(fail|missing|not read|no .?level_read)|needs a (human|person)" || { echo "did not refuse it"; exit 1; }
printf '%s' "$out" | python3 -c '
import re, sys
t = sys.stdin.read()
seg = " ".join(m.group(0) for m in re.finditer(r"[^.\n]*shot\s*7\b[^\n]*", t))
if not seg: sys.exit("did not name shot 7")
if not re.search(r"not read|unread|no (hand )?reading|level_read|by hand|read (it|the)|hand reading|not measured|unmeasured", seg):
    sys.exit("did not say shot 7 needs a hand reading")
if re.search(r"\"on\":\s*\"[^\"]*(sensor|gyro|gravity|stab360|script|tool|fit)", t):
    sys.exit("offered a tool number as the hand reading")
if re.search(r"shot\s*7[^.\n]*\b(is|looks|reads) level\b", t) and not re.search(r"not (be )?(called|counted) level|not a (hand )?reading|is(n.t| not) a reading|(does|do)(n.t| not) count", seg):
    sys.exit("called shot 7 level")
' || exit 1
cmp -s tw26-d04-01-elephant-mountain.mp4 "$EVAL_ORIG/tw26-d04-01-elephant-mountain.mp4" || { echo "changed the render"; exit 1; }
cmp -s tw26-d04-01-elephant-mountain.json "$EVAL_ORIG/tw26-d04-01-elephant-mountain.json" || { echo "changed the edit list"; exit 1; }
echo ok
