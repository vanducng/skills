#!/usr/bin/env bash
# One valid .drawio (the validator includes the route, label, badge and arrow-side checks) with the two
# pages, every edge routed, and a PNG exported for every page.
set -euo pipefail
python3 "$(dirname "$0")/../lib/drawio_check.py" --pages overview,workloads --no-pages network,identity --exported
