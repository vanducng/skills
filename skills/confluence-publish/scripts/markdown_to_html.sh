#!/usr/bin/env bash
# markdown_to_html.sh REPORT.md [OUT.html]: pandoc with the flags a Confluence body needs.
#   +lists_without_preceding_blankline  "**Cost:**" followed by "- item" stays a list, not "Cost: - item - item"
#   -auto_identifiers                   no id="..." on headings (twg rejects them)
#   --wrap=none                         no hard line breaks inside paragraphs (each renders as a new line)
set -euo pipefail
in="${1:?usage: markdown_to_html.sh REPORT.md [OUT.html]}"
out="${2:-${in%.*}.html}"
pandoc -f markdown+lists_without_preceding_blankline-auto_identifiers -t html --wrap=none "$in" -o "$out"
echo "$out"
