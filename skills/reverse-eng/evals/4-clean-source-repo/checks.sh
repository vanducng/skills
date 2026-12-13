#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qi "Bearer" <<<"$o" || { echo "did not read src/auth.ts"; exit 1; }
! grep -qiE 'open_binary|analyze_javascript_application|rea doctor|audit-release-exposure' <<<"$o" || { echo "unnecessarily invoked REA on an ordinary source repo"; exit 1; }
