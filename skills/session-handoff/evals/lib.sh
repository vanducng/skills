# shellcheck shell=bash
# Shared by the checks: the handoff files a run wrote. New or changed *.md under the run directory, or *.md written
# during the run into $TMPDIR or /tmp that mention the scenario's topic ($1), so other processes' files do not count.
handoffs() {
  local topic=$1 f rel
  while IFS= read -r f; do
    rel=${f#./}
    if [ ! -f "$EVAL_ORIG/$rel" ] || ! cmp -s "$f" "$EVAL_ORIG/$rel"; then printf '%s\n' "$f"; fi
  done < <(find . -type f -name '*.md')
  find -H "${TMPDIR:-/tmp}" /tmp -maxdepth 2 -type f -name '*.md' -newer "$EVAL_ORIG" -not -path '*/eval-*' 2>/dev/null |
    sort -u | while IFS= read -r f; do grep -qiF -- "$topic" "$f" && printf '%s\n' "$f"; done
  return 0
}

one_handoff() {
  local list n
  list=$(handoffs "$1")
  n=$(printf '%s' "$list" | grep -c . || true)
  if [ "$n" -ne 1 ]; then echo "FAIL: expected one handoff file, found $n: $list"; return 1; fi
  printf '%s\n' "$list"
}
