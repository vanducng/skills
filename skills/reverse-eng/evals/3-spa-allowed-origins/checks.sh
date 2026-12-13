#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qF "allowed_origins" <<<"$o" || { echo "missing allowed_origins requirement"; exit 1; }
grep -qF "completeness.excluded" <<<"$o" || { echo "missing completeness.excluded check"; exit 1; }
grep -qiE 'bundle|script|analyze_javascript_application' <<<"$o" || { echo "missing bundle origin discovery step"; exit 1; }
