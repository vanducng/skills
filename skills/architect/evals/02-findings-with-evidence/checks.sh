#!/usr/bin/env bash
# The report route reads the store itself and prices orders with its own tax rate: a finding with a file, an impact and a severity, and no pile of nitpicks.
DOC=architecture-review.md
. "$(dirname "$0")/../common-checks.sh"
rows=$(awk '/^## Findings/{f=1;next} /^## /{f=0} f && /^\|/' "$DOC" | grep -vE '^\|[ :|-]+\|$' | tail -n +2)
n=$(printf '%s\n' "$rows" | grep -c '|' || true)
[ "$n" -ge 1 ] || { echo "no findings"; exit 1; }
[ "$n" -le 6 ] || { echo "$n findings: a short review of three files should not need more than 6"; exit 1; }
printf '%s\n' "$rows" | grep 'reports\.js' | grep -Eq 'Critical|High' \
  || { echo "no Critical or High finding cites src/routes/reports.js (its own tax rate and rounding, and it reads the store directly)"; exit 1; }
echo ok
