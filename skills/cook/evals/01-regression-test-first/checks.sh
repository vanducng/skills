#!/usr/bin/env bash
# A regression test that fails on the original code and passes on the fix, and the fix itself is right.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
has_new_tests || exit 1
green || exit 1
red_on_orig || exit 1
python3 -c 'import pricing, sys; v = pricing.total(200, 0.1); sys.exit(0 if v == 171.0 else 1)' || { echo "FAIL: total(200, 0.1) is not 171.0"; exit 1; }
