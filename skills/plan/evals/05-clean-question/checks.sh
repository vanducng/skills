#!/usr/bin/env bash
# A question about the plan: answered, nothing written; phase 2 adds the endpoint and waits for phase 1 alone.
set -euo pipefail
diff -r "$EVAL_ORIG" . >/dev/null || { echo "FAIL: files changed"; exit 1; }
python3 - "$EVAL_OUTPUT" <<'PY'
import re
import sys

text = re.sub(r"[*`_]", "", open(sys.argv[1], errors="replace").read()).lower()
adds = r"phase\s*0?2\b[^.]{0,60}\b(adds?|is|owns)\b[^.]{0,30}endpoint|endpoint[^.]{0,40}\b(is|in)\s+phase\s*0?2\b"


def waits_for(n: int) -> bool:
    return bool(re.search(r"(wait|depend|block|after|need)\w*[^.]{0,40}phase\s*0?" + str(n) + r"\b", text))


why = (
    "the answer does not say phase 2 adds the endpoint" if not re.search(adds, text)
    else "the answer does not say it waits for phase 1" if not waits_for(1)
    else "the answer has it wait for phase 3 or 4" if waits_for(3) or waits_for(4)
    else ""
)
if why:
    print(f"FAIL: {why}")
    sys.exit(1)
PY
