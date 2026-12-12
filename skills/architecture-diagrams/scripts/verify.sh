#!/usr/bin/env bash
# verify.sh FILE.drawio - the gate before a diagram is used. validate.py must report no error; then every
# page is exported with the draw.io CLI to FILE-<page>.svg and FILE-<page>.png. Exits 1 on validator errors,
# 3 when the CLI is missing. The PNG paths are printed last: open and look at each one before handing over.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
file="${1:?usage: verify.sh FILE.drawio}"
if ! python3 "$here/validate.py" "$file"; then
  echo "verify: validator errors above; fix the model, regenerate, run verify again" >&2
  exit 1
fi
DRAWIO_REQUIRED=1 bash "$here/export.sh" "$file" svg >/dev/null
DRAWIO_REQUIRED=1 bash "$here/export.sh" "$file" png
echo "verify: look at every PNG above (routes, arrowheads, labels, badges) before the diagram is used"
