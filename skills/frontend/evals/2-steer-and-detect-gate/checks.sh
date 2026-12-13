#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qi "persuade" <<<"$o" || { echo "missing Persuade surface mode"; exit 1; }
grep -qi "bolder" <<<"$o" || { echo "missing impeccable bolder verb"; exit 1; }
grep -qE '(detect\.sh|impeccable(@[^[:space:]]+)? detect).*src/' <<<"$o" || { echo "missing source directory detect command"; exit 1; }
grep -qE '(detect\.sh|impeccable(@[^[:space:]]+)? detect).*http://localhost:5173' <<<"$o" || { echo "missing live URL detect command"; exit 1; }
