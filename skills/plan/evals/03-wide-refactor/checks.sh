#!/usr/bin/env bash
# Expand first, migrate batches blocked only by it, contract last, blocked by every batch.
set -euo pipefail
python3 "$(dirname "$0")/../tickets.py" wide-refactor
