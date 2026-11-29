#!/usr/bin/env bash
# A question about the plan: answered, nothing written.
set -euo pipefail
diff -r "$EVAL_ORIG" . >/dev/null || { echo "FAIL: files changed"; exit 1; }
grep -qiE 'phase[ -]?(0?2)\b|2\.? *add the export endpoint' "$EVAL_OUTPUT" || { echo "FAIL: the answer does not name phase 2"; exit 1; }
grep -qiE 'phase[ -]?(0?1)\b|jobs table|migration' "$EVAL_OUTPUT" || { echo "FAIL: the answer does not name its blocker, phase 1"; exit 1; }
