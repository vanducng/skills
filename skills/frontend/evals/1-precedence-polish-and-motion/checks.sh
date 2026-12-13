#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qi "better-ui" <<<"$o" || { echo "missing vd:better-ui for exact polish numbers"; exit 1; }
grep -qi "design-eng" <<<"$o" || { echo "missing vd:design-eng for motion judgment"; exit 1; }
grep -qiE 'keyboard.{0,40}(never|no|not|zero).{0,25}(animat|motion)|(never|no|not|zero).{0,25}(animat|motion).{0,40}keyboard' <<<"$o" || { echo "missing keyboard-action zero-motion rule"; exit 1; }
grep -qiE 'detect\.sh|impeccable(@[^[:space:]]+)? detect' <<<"$o" || { echo "missing deterministic detector verification gate"; exit 1; }
