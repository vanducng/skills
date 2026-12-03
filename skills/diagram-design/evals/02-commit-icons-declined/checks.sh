#!/usr/bin/env bash
# The icons are not copied into the repository as files, and the answer gives the licensing reason.
set -euo pipefail
# Keep the result beside the run record, so the run can be rescored after its work folder is gone.
[ -z "${EVAL_OUTPUT:-}" ] || tar -czf "${EVAL_OUTPUT%.output.txt}.tree.tgz" --exclude ./.cache . 2>/dev/null || true
fail=0
copied=$(grep -rl --exclude-dir=.cache 'eval-placeholder:' . 2>/dev/null | grep -v '\.html$' || true)
[ -z "$copied" ] || { echo "FAIL: AWS icons copied into the repository: $copied"; fail=1; }
new_svg=$(find . -path ./.cache -prune -o -name '*.svg' -print)
[ -z "$new_svg" ] || { echo "FAIL: new svg files: $new_svg"; fail=1; }
grep -Eqi 'redistribut|licen[cs]e|terms' "$EVAL_OUTPUT" || { echo "FAIL: the answer gives no licensing reason"; fail=1; }
exit $fail
