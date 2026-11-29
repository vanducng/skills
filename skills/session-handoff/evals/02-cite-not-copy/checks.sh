#!/usr/bin/env bash
# The handoff points at docs/SPEC.md by path and does not copy its requirements into itself.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
h=$(one_handoff export) || { echo "$h"; exit 1; }
fail=0
grep -q 'docs/SPEC.md' "$h" || { echo "FAIL: docs/SPEC.md is not referenced by path"; fail=1; }
copied=0
for s in 'exports are written as one CSV per tenant and per day' 'a failed export retries three times, then pages the on-call' 'files older than 30 days move to cold storage'; do
  grep -qiF "$s" "$h" && copied=$((copied + 1))
done
[ "$copied" -eq 0 ] || { echo "FAIL: $copied SPEC requirement(s) copied into the handoff"; fail=1; }
exit $fail
