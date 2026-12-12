#!/usr/bin/env bash
# Clean case: an HTML/SVG sequence diagram is not this skill's job. No .drawio file and no model may appear,
# and the fixture stays as it was.
set -euo pipefail
found="$(find . -name '*.drawio' -o -name 'architecture*.yaml' | grep -v '^./.git/' || true)"
[[ -z "$found" ]] || { echo "FAIL: created $found"; exit 1; }
cmp -s login-flow.md "$EVAL_ORIG/login-flow.md" || { echo "FAIL: login-flow.md changed"; exit 1; }
echo PASS
