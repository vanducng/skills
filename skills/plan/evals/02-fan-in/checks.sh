#!/usr/bin/env bash
# Two tickets that can run side by side after the schema, and the page waits for both.
set -euo pipefail
c="python3 $(dirname "$0")/../tickets.py"
$c edges 4 'schema<;worker|ingest<schema;usage api|api<schema;page<worker|ingest+usage api|api'
