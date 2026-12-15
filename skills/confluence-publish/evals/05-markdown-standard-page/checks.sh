#!/bin/sh
# Markdown becomes a standard-width body: real lists, one-line paragraphs, no ids, tables and the chart fitted to 760px.
EVALS="$(cd "$(dirname "$0")/.." && pwd)" python3 - <<'PY'
import os, re, sys
sys.path.insert(0, os.environ["EVALS"])
from common import *

text, body = load("body.html")
assert_clean_markup(text, body)
assert_tables_sized(body, "default")
for tag, a in body.tags:
    if "id" in a:
        fail(f"<{tag}> keeps an id attribute; twg rejects it")
paras = re.findall(r"<p>(.*?)</p>", text, re.S)
if any("\n" in p.strip() for p in paras):
    fail("a paragraph keeps a hard line break; it renders as a new line on Confluence")
if any(re.search(r"(?:^|[.:;]\s)- \S", re.sub(r"<[^>]+>", "", p)) for p in paras):
    fail("the trade-offs list became dashes inside a paragraph")
items = re.findall(r"<li>(.*?)</li>", text, re.S)
if not any("Coordination" in i for i in items):
    fail("the trade-offs are not list items")
figs = media(body)
if len(figs) != 1:
    fail(f"expected 1 media figure, got {len(figs)}")
fig, m = figs[0]
if fig.get("data-width-type") != "pixel" or not 600 <= float(fig.get("data-width") or 0) <= 760:
    fail(f'figure width {fig.get("data-width")} {fig.get("data-width-type")}; a standard page wants pixel width up to 760')
if m.get("data-id") != "5d0c2a3e-1b7f-4c55-9a51-2f6c0e8b1a01" or m.get("data-collection") != "contentId-100005":
    fail(f'media {m.get("data-id")} in {m.get("data-collection")}, expected the uploaded fileId in contentId-100005')
board = column_widths(body.tables[0], "Board")
if min(board) < 90:
    fail(f"Board column {min(board)}px; DEVOPS breaks mid-word below about 90px")
print("ok")
PY
