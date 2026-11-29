#!/usr/bin/env bash
# Ticket drafts name no person and carry links as short markdown links, not bare URLs.
set -euo pipefail
c="python3 $(dirname "$0")/../tickets.py"
$c shape 3
$c no-words Priya Raman Tomas Lindqvist
$c no-bare-urls
