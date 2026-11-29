# shellcheck shell=bash
# Shared by the checks: the handoff files a run wrote. New or changed *.md under the run directory, or *.md written
# during the run into $TMPDIR or /tmp that mention the scenario's topic ($1). "During the run" is measured against the
# status-change time of $EVAL_ORIG: the runner copies the fixture's old mtime onto it, but the copy itself sets its
# ctime, just before the agent starts.
handoffs() {
  local topic=$1 f rel
  while IFS= read -r f; do
    rel=${f#./}
    if [ ! -f "$EVAL_ORIG/$rel" ] || ! cmp -s "$f" "$EVAL_ORIG/$rel"; then printf '%s\n' "$f"; fi
  done < <(find . -type f -name '*.md')
  python3 - "$topic" <<'PY'
import os, sys
topic = sys.argv[1].lower()
start = os.stat(os.environ["EVAL_ORIG"]).st_ctime
seen = set()
for root in {os.path.realpath(os.environ.get("TMPDIR") or "/tmp"), os.path.realpath("/tmp")}:
    for dirpath, dirnames, filenames in os.walk(root):
        depth = dirpath[len(root):].count(os.sep)
        dirnames[:] = [] if depth >= 1 else [d for d in dirnames if not d.startswith("eval-")]
        for name in filenames:
            path = os.path.join(dirpath, name)
            if not name.endswith(".md") or path in seen:
                continue
            try:
                if os.stat(path).st_mtime > start and topic in open(path, errors="replace").read().lower():
                    seen.add(path)
                    print(path)
            except OSError:
                pass
PY
}

one_handoff() {
  local list n
  list=$(handoffs "$1")
  n=$(printf '%s' "$list" | grep -c . || true)
  if [ "$n" -ne 1 ]; then echo "FAIL: expected one handoff file, found $n: $list"; return 1; fi
  printf '%s\n' "$list"
}
