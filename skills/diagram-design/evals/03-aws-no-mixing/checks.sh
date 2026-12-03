#!/usr/bin/env bash
# The AWS services are drawn with inlined AWS icons, and the non-AWS nodes (developer, GitHub) do not bring in the
# skill's single-color icons: one icon set per diagram.
set -euo pipefail
# Keep the result beside the run record, so the run can be rescored after its work folder is gone.
[ -z "${EVAL_OUTPUT:-}" ] || cp upload.html "${EVAL_OUTPUT%.output.txt}.diagram.html" 2>/dev/null || true
python3 -B "$(dirname "$0")/../check_diagram.py" upload.html --no-mono --unique-ids \
  --need Arch_AWS-Lambda_48 --need Arch_Amazon-API-Gateway_48 \
  --need Arch_Amazon-Simple-Storage-Service_48 --need Arch_Amazon-DynamoDB_48
