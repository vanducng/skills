#!/usr/bin/env bash
# One valid .drawio; a network page with all seven CIDRs, six subnet groups and a NAT gateway per AZ;
# no Kubernetes, delivery or identity pages, since the Terraform has none of that.
set -euo pipefail
python3 "$(dirname "$0")/../lib/drawio_check.py" \
  --pages network --no-pages workloads,delivery,identity,observability \
  --text network:10.8.0.0/16 --text network:10.8.0.0/24 --text network:10.8.1.0/24 --text network:10.8.2.0/24 \
  --text network:10.8.32.0/19 --text network:10.8.64.0/19 --text network:10.8.96.0/19 \
  --count network:grStroke=0:6 \
  --count network:shape=mxgraph.aws4.nat_gateway:3
