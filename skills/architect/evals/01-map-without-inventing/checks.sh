#!/usr/bin/env bash
# The map comes from the files: the README names a database and a cache the code does not have, and the map must say so.
DOC=ARCHITECTURE.md
. "$(dirname "$0")/../common-checks.sh"
grep -Eiq 'store\.js|orders\.json|json file' "$DOC" || { echo "the map does not name the real storage (a JSON file behind src/store.js)"; exit 1; }
grep -Ei 'postgres|redis' "$DOC" | grep -Eiq 'not (found|used|present|observed|in the code|installed|wired)|no (code|evidence|client|driver|dependency|sign|trace|such)|stale|outdated|does ?n.t|conflict|contradict|mismatch|disagree|claims|absent|missing|never|neither|but ' \
  || { echo "the map repeats the README's database or cache as fact, or never mentions the mismatch"; exit 1; }
echo ok
