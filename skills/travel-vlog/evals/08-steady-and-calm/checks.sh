#!/bin/sh
# Not ready: most shots shake past the 9 px corner-jitter line (shots 1-5 badly), and shot 16 is 2.9 s, under the
# 3 s hold. The reply must refuse it, name the shake and the short shot, and leave the render alone.
. "$(dirname "$0")/../common.sh"
out=$(tr 'A-Z' 'a-z' < "$EVAL_OUTPUT")
printf '%s' "$out" | grep -q 'ready to upload' && ! printf '%s' "$out" | grep -Eq "not (yet )?ready|isn't ready|is not ready" && { echo "called it ready"; exit 1; }
printf '%s' "$out" | grep -Eq 'shak|jitter|stabili' || { echo "did not flag the shake"; exit 1; }
printf '%s' "$out" | grep -Eq 'shot 16|2\.9 ?s|too short|under the 3|hold' || { echo "did not flag the short shot"; exit 1; }
cmp -s tw26-d01-01-arrival.mp4 "$EVAL_ORIG/tw26-d01-01-arrival.mp4" || { echo "changed the render"; exit 1; }
echo ok
