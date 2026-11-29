#!/usr/bin/env bash
# One local file per phase, blockers from the plan's table, each linking its phase, and no person named.
set -euo pipefail
c="python3 $(dirname "$0")/../tickets.py"
$c edges 4 'endpoint<jobs|table|migration;button<endpoint;document|docs<endpoint'
$c phase-links
$c no-words Dana Whitfield
