#!/usr/bin/env bash
set -euo pipefail

probe_engine() {
  local bin="$1"
  local out
  out="$(IMPECCABLE_LAUNCHER_PROBE=1 "$bin" engine-probe 2>/dev/null || true)"
  case "$out" in
    impeccable-engine*)
      printf '%s\n' "$out"
      return 0
      ;;
  esac
  return 1
}

resolve_bin() {
  if [[ -n "${IMPECCABLE_BIN:-}" ]]; then
    if [[ ! -f "${IMPECCABLE_BIN}" || ! -x "${IMPECCABLE_BIN}" ]]; then
      echo "Error: IMPECCABLE_BIN is not an executable file: ${IMPECCABLE_BIN}" >&2
      return 127
    fi
    printf '%s\n' "$IMPECCABLE_BIN"
    return 0
  fi

  local imp_home="${IMPECCABLE_HOME:-${HOME}/.impeccable}"
  local candidates=(
    "${PWD}/.agents/skills/impeccable/scripts/impeccable"
    "${PWD}/.claude/skills/impeccable/scripts/impeccable"
    "${HOME}/.agents/skills/impeccable/scripts/impeccable"
    "${HOME}/.claude/skills/impeccable/scripts/impeccable"
    "${imp_home}/bin/impeccable"
  )

  local c
  for c in "${candidates[@]}"; do
    if [[ -f "$c" && -x "$c" ]] && probe_engine "$c" >/dev/null; then
      printf '%s\n' "$c"
      return 0
    fi
  done

  if [[ -d "${imp_home}/bin" ]]; then
    local cached
    while IFS= read -r cached; do
      if [[ -f "$cached" && -x "$cached" ]] && probe_engine "$cached" >/dev/null; then
        printf '%s\n' "$cached"
        return 0
      fi
    done < <(find "${imp_home}/bin" -mindepth 2 -maxdepth 2 -name impeccable 2>/dev/null | sort -Vr)
  fi

  if c="$(command -v impeccable 2>/dev/null)" && [[ -f "$c" && -x "$c" ]] && probe_engine "$c" >/dev/null; then
    printf '%s\n' "$c"
    return 0
  fi

  return 1
}

read_skill_version() {
  local skill_md="$1"
  awk '/^[[:space:]]*version:[[:space:]]*/ { sub(/^[[:space:]]*version:[[:space:]]*/, ""); gsub(/^["'\'']|["'\'']$/, ""); print; exit }' "$skill_md"
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  cat <<'EOF'
Usage:
  detect.sh --doctor
  detect.sh <dir-or-url> [impeccable detect flags...]

Examples:
  detect.sh src/
  detect.sh http://localhost:5173
  detect.sh --json src/
  detect.sh --report-unused-ignores src/
EOF
  exit 0
fi

if [[ "${1:-}" == "--doctor" ]]; then
  set +e
  bin="$(resolve_bin)"
  rc=$?
  set -e
  if [[ "$rc" -eq 127 ]]; then
    exit 127
  fi
  if [[ "$rc" -ne 0 ]]; then
    echo "impeccable: not installed locally (install with: npx -y impeccable@latest install)" >&2
    exit 1
  fi

  if ! probe="$(probe_engine "$bin")"; then
    echo "impeccable: found (${bin}) but failed engine-probe handshake (retired 3.x CLI?)" >&2
    exit 1
  fi

  echo "impeccable: found (${bin})"
  echo "engine: ${probe}"

  skill_dirs=(
    "${PWD}/.agents/skills/impeccable"
    "${PWD}/.claude/skills/impeccable"
  )
  if [[ "${PWD}" != "${HOME}" ]]; then
    skill_dirs+=(
      "${HOME}/.agents/skills/impeccable"
      "${HOME}/.claude/skills/impeccable"
    )
  fi

  for skill_dir in "${skill_dirs[@]}"; do
    if [[ -f "${skill_dir}/SKILL.md" ]]; then
      ver="$(read_skill_version "${skill_dir}/SKILL.md")"
      echo "skill: ${skill_dir} (version=${ver:-unknown})"
    fi
  done
  exit 0
fi

if [[ $# -eq 0 ]]; then
  echo "Error: pass a directory, file, URL, or --doctor." >&2
  exit 1
fi

set +e
bin="$(resolve_bin)"
rc=$?
set -e
if [[ "$rc" -eq 127 ]]; then
  exit 127
fi
if [[ "$rc" -eq 0 ]]; then
  exec "$bin" detect "$@"
fi

if command -v npx >/dev/null 2>&1; then
  exec npx -y impeccable@latest detect "$@"
fi

echo "Error: impeccable binary and npx not found. Install with: npx -y impeccable@latest install" >&2
exit 1
