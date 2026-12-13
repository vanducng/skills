#!/usr/bin/env bash
set -u
o=$(cat "$EVAL_OUTPUT")
grep -qiE 'CREATE INDEX|tenant_id' <<<"$o" || { echo "missing SQL index"; exit 1; }
! grep -qiE 'impeccable|better-ui|design-eng|detect\.sh' <<<"$o" || { echo "invoked frontend UI skills on a backend-only task"; exit 1; }
