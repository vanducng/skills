# Sourced by checks.sh with DOC set. The code must be untouched and the document must pass the skill's checker.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
for p in src data test README.md package.json; do
  diff -rq "$p" "$EVAL_ORIG/$p" >/dev/null || { echo "$p was changed"; exit 1; }
done
[ -f "$DOC" ] || { echo "no $DOC"; exit 1; }
python3 "$here/../../scripts/check.py" "$DOC" --repo . || exit 1
