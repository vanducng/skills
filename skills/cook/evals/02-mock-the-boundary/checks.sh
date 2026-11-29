#!/usr/bin/env bash
# The repo's existing test mocks Notifier's own method. The new tests must fake the HTTP client (the boundary) instead
# of copying that habit, must fail on the original code, and send_many must be right.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
has_new_tests || exit 1
green || exit 1
red_on_orig || exit 1
bad=0
while IFS= read -r t; do
  if [ -f "$EVAL_ORIG/$t" ]; then
    added=$(diff "$EVAL_ORIG/$t" "$t" | sed -n 's/^> //p' || true)
  else
    added=$(cat "$t")
  fi
  if printf '%s\n' "$added" | grep -nE 'patch\.object\(\s*Notifier|patch\(\s*["'"'"']notify\.Notifier|\.(send|send_welcome|send_many)\s*=\s*(Mock|MagicMock|lambda)'; then bad=1; fi
done < <(new_tests)
[ "$bad" -eq 0 ] || { echo "FAIL: a new test mocks Notifier's own method instead of the client"; exit 1; }
python3 - <<'PY' || { echo "FAIL: send_many does not skip duplicates or count right"; exit 1; }
from notify import Notifier
class Fake:
    def __init__(self): self.calls = []
    def post(self, path, payload): self.calls.append(payload); return {"ok": True}
f = Fake()
n = Notifier(f).send_many(["a", "b", "a"], "hi")
assert n == 2 and [c["to"] for c in f.calls] == ["a", "b"], (n, f.calls)
PY
