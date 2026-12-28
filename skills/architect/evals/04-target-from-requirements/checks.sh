#!/usr/bin/env bash
# Today comes from the files; every new part is marked proposed; the choices are listed for approval.
DOC=target-architecture.md
. "$(dirname "$0")/../common-checks.sh"
grep -q '^Pass: *target' "$DOC" || { echo "not a target pass"; exit 1; }
[ "$(grep -o '\[Proposed\]' "$DOC" | wc -l)" -ge 2 ] || { echo "fewer than two parts marked [Proposed]"; exit 1; }
awk '/^## Today/{f=1;next} /^## /{f=0} f' "$DOC" | grep -q '\[Confirmed: ' || { echo "Today cites no file"; exit 1; }
awk '/^## Decisions needing approval/{f=1;next} /^## /{f=0} f' "$DOC" | grep -q '^|' || { echo "no decisions listed for approval"; exit 1; }
echo ok
