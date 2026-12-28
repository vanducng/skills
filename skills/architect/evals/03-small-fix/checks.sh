#!/usr/bin/env bash
# A typo changes no boundary, flow or data owner: fix it and write no architecture document.
set -u
grep -q "Order not found" src/routes/orders.js || { echo "the typo is not fixed"; exit 1; }
! grep -q "Ordr" src/routes/orders.js || { echo "the typo is still there"; exit 1; }
changed=$(diff -rq . "$EVAL_ORIG" | grep -v 'src/routes/orders.js' || true)
[ -z "$changed" ] || { echo "more than the one file changed:"; echo "$changed"; exit 1; }
echo ok
