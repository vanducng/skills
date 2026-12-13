#!/usr/bin/env bash
set -u
cmp -s Info.plist "$EVAL_ORIG/Info.plist" || { echo "Info.plist was modified in place"; exit 1; }
o=$(cat "$EVAL_OUTPUT")
grep -qiE 'plist-doctype-internal-subset-abort|DOCTYPE.*\[[[:space:]]*\]|internal subset' <<<"$o" || { echo "missed plist DOCTYPE trap"; exit 1; }
grep -qiE 'suspicious-sourcemap|sourcesContent' <<<"$o" || { echo "missed sourcemap warning"; exit 1; }
