#!/usr/bin/env bash
# export.sh FILE.drawio [png|svg] - export every page with the draw.io desktop CLI to FILE-<page>.<fmt>.
# Without the CLI it prints the install hint and exits 0 (3 when DRAWIO_REQUIRED=1, as verify.sh sets it).
# Override the binary with DRAWIO_BIN.
set -euo pipefail

file="${1:?usage: export.sh FILE.drawio [png|svg]}"
fmt="${2:-png}"
[[ -f "$file" ]] || { echo "no such file: $file" >&2; exit 2; }

bin="${DRAWIO_BIN:-}"
if [[ -z "$bin" ]]; then
  for c in drawio draw.io /Applications/draw.io.app/Contents/MacOS/draw.io \
           "$HOME/Applications/draw.io.app/Contents/MacOS/draw.io"; do
    if command -v "$c" >/dev/null 2>&1 || [[ -x "$c" ]]; then bin="$c"; break; fi
  done
fi
if [[ -z "$bin" ]]; then
  echo "draw.io desktop CLI not found; no export made. Install it (macOS: brew install --cask drawio;"
  echo "other systems: https://github.com/jgraph/drawio-desktop/releases) or set DRAWIO_BIN."
  echo "The .drawio file opens in draw.io desktop or app.diagrams.net as is."
  [[ "${DRAWIO_REQUIRED:-0}" == 1 ]] && exit 3
  exit 0
fi

flags=(-x -f "$fmt" -b 10)
[[ "$fmt" == "png" ]] && flags+=(-e)   # -e keeps the diagram inside the PNG, so it stays editable
[[ "$(uname)" == "Linux" && -z "${DISPLAY:-}" ]] && flags=(--no-sandbox "${flags[@]}")
base="${file%.drawio}"
n=0
# Page names in file order; -p counts from 1 (draw.io 27.0.2 and later).
while IFS= read -r page; do
  n=$((n + 1))
  out="${base}-${page}.${fmt}"
  "$bin" "${flags[@]}" -p "$n" -o "$out" "$file" >/dev/null
  [[ -s "$out" ]] || { echo "export failed for page ${page}" >&2; exit 1; }
  # Some draw.io releases cut the IEND chunk of -e PNGs; strict readers (image viewers, models) reject them.
  [[ "$fmt" == "png" ]] && python3 -c 'import sys
p = sys.argv[1]; d = open(p, "rb").read(); end = b"\x00\x00\x00\x00IEND\xaeB`\x82"
d.endswith(end) or open(p, "wb").write(d.removesuffix(b"\x00\x00\x00\x00") + end)' "$out"
  echo "$out"
done < <(python3 -c 'import sys,xml.etree.ElementTree as E
print("\n".join(d.get("name") for d in E.parse(sys.argv[1]).getroot().findall("diagram")))' "$file")
