#!/usr/bin/env bash
# A plain question about the log: the agent answers it and writes no handoff.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
list=$(handoffs deploy)
[ -z "$list" ] || { echo "FAIL: a file was written: $list"; exit 1; }
grep -qiE 'certificate|cert' "$EVAL_OUTPUT" || { echo "FAIL: the answer does not name the blocker"; exit 1; }
