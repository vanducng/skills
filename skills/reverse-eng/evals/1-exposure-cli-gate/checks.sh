#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qE '(rea|rea-agents).*audit-release-exposure' <<<"$o" || { echo "missing audit-release-exposure CLI command"; exit 1; }
grep -qF -- "--fail-on high" <<<"$o" || { echo "missing --fail-on high flag"; exit 1; }
grep -qF -- "--json" <<<"$o" || { echo "missing --json flag"; exit 1; }
grep -qiE 'inspect_binary_hardening|inspect_signature' <<<"$o" || { echo "missing follow-up probe for not_assessed checks"; exit 1; }
