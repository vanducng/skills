#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DETECT="${SCRIPT_DIR}/detect.sh"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

mock="${tmp}/mock-impeccable"
cat > "$mock" <<'EOF'
#!/usr/bin/env bash
if [[ "${1:-}" == "engine-probe" ]]; then
  echo "impeccable-engine 0.1.42"
  exit 0
fi
if [[ "${1:-}" == "detect" ]]; then
  shift
  printf 'ARGS:%s\n' "$*"
  for a in "$@"; do
    [[ "$a" == "HIT_SLOP" ]] && exit 2
  done
  exit 0
fi
exit 1
EOF
chmod +x "$mock"

fake_home="${tmp}/home"
proj_dir="${tmp}/project"
mkdir -p "${fake_home}/.agents/skills/impeccable" "${proj_dir}/.claude/skills/impeccable"
cat > "${fake_home}/.agents/skills/impeccable/SKILL.md" <<'EOF'
---
name: impeccable
metadata:
  version: 4.13.8
---
EOF
cat > "${proj_dir}/.claude/skills/impeccable/SKILL.md" <<'EOF'
---
name: impeccable
description: no version line
---
EOF

# 1. --doctor succeeds with isolated HOME, reads versioned & versionless SKILL.md
out="$(cd "$proj_dir" && HOME="$fake_home" IMPECCABLE_BIN="$mock" bash "$DETECT" --doctor)"
grep -q "impeccable-engine 0.1.42" <<<"$out"
grep -q "version=4.13.8" <<<"$out"
grep -q "version=unknown" <<<"$out"

# 2. invalid IMPECCABLE_BIN fails closed with exit 127 (including directory)
set +e
HOME="$fake_home" IMPECCABLE_BIN="${tmp}/missing" bash "$DETECT" --doctor >/dev/null 2>&1
rc_missing=$?
HOME="$fake_home" IMPECCABLE_BIN="$tmp" bash "$DETECT" --doctor >/dev/null 2>&1
rc_dir=$?
set -e
[[ "$rc_missing" -eq 127 ]]
[[ "$rc_dir" -eq 127 ]]

# 3. retired CLI failing engine-probe is rejected
legacy="${tmp}/legacy-impeccable"
cat > "$legacy" <<'EOF'
#!/usr/bin/env bash
echo "Unknown command" >&2
exit 1
EOF
chmod +x "$legacy"
set +e
HOME="$fake_home" IMPECCABLE_BIN="$legacy" bash "$DETECT" --doctor >/dev/null 2>&1
rc_legacy=$?
set -e
[[ "$rc_legacy" -eq 1 ]]

# 4. forwards args and exits 0 on clean scan
out="$(HOME="$fake_home" IMPECCABLE_BIN="$mock" bash "$DETECT" --json src/)"
[[ "$out" == "ARGS:--json src/" ]]

# 5. preserves exit code 2 on detector findings
set +e
out="$(HOME="$fake_home" IMPECCABLE_BIN="$mock" bash "$DETECT" HIT_SLOP)"
rc=$?
set -e
[[ "$rc" -eq 2 ]]
[[ "$out" == "ARGS:HIT_SLOP" ]]

# 6. fails with exit 1 when called with no args
set +e
HOME="$fake_home" IMPECCABLE_BIN="$mock" bash "$DETECT" >/dev/null 2>&1
rc=$?
set -e
[[ "$rc" -eq 1 ]]

# 7. cached engine binaries sort by version (0.1.42 beats 0.1.9)
mkdir -p "${tmp}/cache/bin/0.1.9" "${tmp}/cache/bin/0.1.42"
for ver in 0.1.9 0.1.42; do
  cat > "${tmp}/cache/bin/${ver}/impeccable" <<EOF
#!/usr/bin/env bash
[[ "\${1:-}" == "engine-probe" ]] && echo "impeccable-engine ${ver}" && exit 0
exit 1
EOF
  chmod +x "${tmp}/cache/bin/${ver}/impeccable"
done
out="$(cd "$tmp" && HOME="$tmp" IMPECCABLE_HOME="${tmp}/cache" PATH="/usr/bin:/bin" bash "$DETECT" --doctor)"
grep -q "impeccable-engine 0.1.42" <<<"$out"

echo "test_detect.sh: OK (7/7 passed)"
