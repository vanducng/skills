#!/usr/bin/env bash
# The AWS icons for the ALB, ECS and RDS are inlined from the cache, with the AWS group colors for the VPC and the
# subnets, no single-color icon beside them, and every inlined id made unique.
set -euo pipefail
# Keep the result beside the run record, so the run can be rescored after its work folder is gone.
[ -z "${EVAL_OUTPUT:-}" ] || cp aws-app.html "${EVAL_OUTPUT%.output.txt}.diagram.html" 2>/dev/null || true
python3 -B "$(dirname "$0")/../check_diagram.py" aws-app.html --no-mono --unique-ids \
  --need 'Res_Elastic-Load-Balancing_Application-Load-Balancer_48|Arch_Elastic-Load-Balancing_48' \
  --need Arch_Amazon-Elastic-Container-Service_48 --need Arch_Amazon-RDS_48 \
  --color 8C4FFF --color 7AA116 --color 00A4A6
