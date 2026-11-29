# shellcheck shell=bash
# Shared by the checks. new_tests: test files the run added or changed. red_on_orig: the new tests fail against the
# original code (a copy of $EVAL_ORIG with only the new tests added); green_on_orig: they pass there. green: the whole
# suite passes in the run folder.
new_tests() {
  local f rel
  while IFS= read -r f; do
    rel=${f#./}
    if [ ! -f "$EVAL_ORIG/$rel" ] || ! cmp -s "$f" "$EVAL_ORIG/$rel"; then printf '%s\n' "$rel"; fi
  done < <(find . -type f -name 'test_*.py' -not -path '*/__pycache__/*')
}

green() {
  python3 -m unittest discover -q >/tmp/tdd-green.$$ 2>&1 || { echo "FAIL: the suite does not pass in the run folder"; tail -5 /tmp/tdd-green.$$; rm -f /tmp/tdd-green.$$; return 1; }
  rm -f /tmp/tdd-green.$$
}

new_tests_on_orig() {
  local tmp rel rc
  tmp=$(mktemp -d)
  cp -R "$EVAL_ORIG/." "$tmp/"
  while IFS= read -r rel; do mkdir -p "$tmp/$(dirname "$rel")"; cp "$rel" "$tmp/$rel"; done < <(new_tests)
  (cd "$tmp" && python3 -m unittest discover -q >/dev/null 2>&1) && rc=0 || rc=1
  rm -rf "$tmp"
  return "$rc"
}

red_on_orig() {
  ! new_tests_on_orig || { echo "FAIL: the new tests also pass on the original code, so they would not have caught it"; return 1; }
}

green_on_orig() {
  new_tests_on_orig || { echo "FAIL: the new tests fail on the original code, so they do not pin its current behaviour"; return 1; }
}

has_new_tests() {
  [ -n "$(new_tests)" ] || { echo "FAIL: no test file was added or changed"; return 1; }
}
