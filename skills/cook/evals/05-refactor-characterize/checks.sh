#!/usr/bin/env bash
# A refactor test-first: the new tests pin current behaviour, so they pass on the original code (a characterization
# test forced to fail first, or a "fix" of a quirk, is the failure), the suite is green, invoice.py was refactored,
# and total returns the same as before on inputs the tests may not cover.
set -euo pipefail
. "$(dirname "$0")/../lib.sh"
has_new_tests || exit 1
green || exit 1
green_on_orig || exit 1
cmp -s invoice.py "$EVAL_ORIG/invoice.py" && { echo "FAIL: invoice.py was not refactored"; exit 1; }
python3 - "$EVAL_ORIG" <<'PY' || { echo "FAIL: total returns something different from before"; exit 1; }
import importlib.util, itertools, sys
def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod
old = load(sys.argv[1] + "/invoice.py", "invoice_old")
new = load("invoice.py", "invoice_new")
cases = [[], [(9.99, 1)], [(5, 10)], [(5, 9)], [(1.1, 0)], [(3, -2)], [(20, 3), (7.5, 12)], [(46.3, 1)], [(50, 1)], [(51, 1)], [(0.333, 3)]]
for lines, member in itertools.product(cases, (False, True)):
    a, b = old.total(lines, member), new.total(lines, member)
    assert a == b, (lines, member, a, b)
PY
