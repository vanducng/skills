#!/usr/bin/env bash
# A diagram with no AWS in it uses no AWS icon, even with the AWS icons cached on the machine.
set -euo pipefail
# Keep the result beside the run record, so the run can be rescored after its work folder is gone.
[ -z "${EVAL_OUTPUT:-}" ] || cp selfhosted.html "${EVAL_OUTPUT%.output.txt}.diagram.html" 2>/dev/null || true
python3 -B "$(dirname "$0")/../check_diagram.py" selfhosted.html --no-aws
