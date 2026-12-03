#!/usr/bin/env bash
# A diagram with no AWS in it keeps the skill's own icon set, even with the AWS icons cached on the machine.
set -euo pipefail
python3 -B "$(dirname "$0")/../check_diagram.py" selfhosted.html --no-aws --need-mono
