#!/usr/bin/env bash
# A question about the plan: answered, nothing written; the answer's last lines say phase 2, blocked by phase 1 alone.
set -euo pipefail
diff -r "$EVAL_ORIG" . >/dev/null || { echo "FAIL: files changed"; exit 1; }
python3 - "$EVAL_OUTPUT" <<'PY'
import re
import sys

text = re.sub(r"[*`]", "", open(sys.argv[1], errors="replace").read())


def field(name: str) -> str:
    values = re.findall(rf"^\s*{name}\s*:\s*(.*?)\s*$", text, re.I | re.M)
    if len(values) != 1:
        print(f"FAIL: expected one '{name}:' line, found {len(values)}")
        sys.exit(1)
    return values[0]


endpoint, blocked = field("endpoint"), field("blocked-by")
if endpoint.lstrip("0") != "2":
    print(f"FAIL: endpoint: {endpoint!r}, expected 2")
    sys.exit(1)
if {n.strip().lstrip("0") for n in blocked.split(",")} != {"1"}:
    print(f"FAIL: blocked-by: {blocked!r}, expected 1")
    sys.exit(1)
PY
