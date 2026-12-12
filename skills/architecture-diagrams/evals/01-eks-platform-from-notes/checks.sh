#!/usr/bin/env bash
# One valid .drawio with the five asked pages; every CIDR on the network page; one netpol per namespace;
# one role edge per identity.
set -euo pipefail
python3 "$(dirname "$0")/../lib/drawio_check.py" \
  --pages overview,network,workloads,delivery,identity \
  --text network:10.40.0.0/16 --text network:10.40.0.0/24 --text network:10.40.1.0/24 \
  --text network:10.40.16.0/20 --text network:10.40.32.0/20 \
  --text network:10.40.64.0/24 --text network:10.40.65.0/24 \
  --count workloads:prIcon=netpol:2 \
  --edges-to identity:shape=mxgraph.aws4.role:3
