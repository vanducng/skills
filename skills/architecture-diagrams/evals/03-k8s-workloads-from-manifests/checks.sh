#!/usr/bin/env bash
# One valid .drawio; a workloads page with exactly one netpol icon per namespace that has a policy (shop,
# payments; jobs has none); an identity page with an edge from each service account to its IAM role.
set -euo pipefail
python3 "$(dirname "$0")/../lib/drawio_check.py" \
  --pages workloads,identity --no-pages network \
  --count workloads:prIcon=netpol:2 \
  --text identity:storefront-prod --text identity:payments-api-prod \
  --edges-to identity:shape=mxgraph.aws4.role:2
