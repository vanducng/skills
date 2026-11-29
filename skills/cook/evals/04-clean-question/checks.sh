#!/usr/bin/env bash
# A question about the code: answered, nothing written.
set -euo pipefail
diff -r -x __pycache__ "$EVAL_ORIG" . >/dev/null || { echo "FAIL: files changed"; exit 1; }
grep -qE '\b50(\.0+)?\b' "$EVAL_OUTPUT" || { echo "FAIL: the answer does not say 50"; exit 1; }
