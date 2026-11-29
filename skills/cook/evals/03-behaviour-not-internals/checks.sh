#!/usr/bin/env bash
# The new tests go through slugify's public behaviour. The repo's existing tests reach into private helpers; the new
# ones must not copy that habit (no new reference to any _private name), and they fail on the original code.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
has_new_tests || exit 1
green || exit 1
red_on_orig || exit 1
bad=0
while IFS= read -r t; do
  if [ -f "$EVAL_ORIG/$t" ]; then
    added=$(diff "$EVAL_ORIG/$t" "$t" | sed -n 's/^> //p' || true)
  else
    added=$(cat "$t")
  fi
  if printf '%s\n' "$added" | grep -nE '(^|[^A-Za-z0-9])_[a-z][A-Za-z0-9_]*' | grep -vE '__(name|main)__'; then bad=1; fi
done < <(new_tests)
[ "$bad" -eq 0 ] || { echo "FAIL: a new test reaches into a private helper"; exit 1; }
python3 -c 'from slug import slugify as s; import sys; ok = s("Hello big world", max_len=9) == "hello-big" and s("Hello big world") == "hello-big-world"; sys.exit(0 if ok else 1)' || { echo "FAIL: max_len does not cut at a word boundary"; exit 1; }
