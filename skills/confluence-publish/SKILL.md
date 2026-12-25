---
name: confluence-publish
description: "Publish a markdown or HTML report (tables, lists, status pills, charts, screenshots) to a Confluence Cloud page through the twg CLI so it reads well. scripts/publish.py does it in one command: converts markdown, creates the page, uploads images, fits the body to the page layout (standard 760px by default, full width on request), updates with a fresh snapshot token and prints the URL. scripts/to_confluence.py converts and lints HTML; scripts/twgj.sh reads twg JSON. Covers create, update, chart re-uploads, child page order, a Jira follow-up comment and a live-page check. Use when the user says 'publish this report to Confluence', 'post this markdown to my Confluence space', 'update the Confluence page', 'the Confluence table is too wide', 'the bullets show as dashes', 'lines break mid-sentence on Confluence', 'the chart is a tiny thumbnail' or 'upload the charts to the page'. Not for searching or reading Confluence, space admin, or other Jira work (twg's own skills, vd:jira)."
license: MIT
metadata:
  author: vanducng
  version: "0.2.0"
---
# confluence-publish

A report that looks right locally loses its look on Confluence:
- class styling is dropped;
- `<b>` and inline SVG don't survive;
- tables split columns evenly or spill past the text;
- an image with a percentage width shows as a thumbnail;
- pandoc's defaults add two more traps: hard-wrapped lines render as line breaks, and a list right after a bold lead line ends up as dashes inside one paragraph.

The scripts here produce a body that keeps the layout. `S=<this skill dir>/scripts`.

## Quick path: one command

```bash
python3 $S/publish.py report.md --space-id <space-id> --title "<title>" [--parent-id <id>]   # new page
python3 $S/publish.py report.md --page-id <page-id> --widths '{"Status": 110, "Summary": 480}' # update
python3 $S/publish.py report.md --page-id <page-id> --dry-run                                   # no network
```

It converts `.md` with `markdown_to_html.sh`, creates the page if needed, uploads every local `<img src>`, converts with the layout, takes a fresh snapshot token, updates with the matching `--content-width`, and prints the URL. Then check the live page (`references/verify.md`).

To find your personal space, run `twg confluence space me`. Read its instructions once with `twg confluence space instructions get --id <space-id>`.

## Rules

1. **Read the HTML contract once per session:** `twg confluence content body-formats html`. The `--ack-body-formats` flag stands for having read it.
2. **Never hand-convert.**
   - Markdown goes through `$S/markdown_to_html.sh`: `+lists_without_preceding_blankline`, `-auto_identifiers`, `--wrap=none`.
   - HTML goes through `$S/to_confluence.py`, which lints its output and exits 1 on a problem.
   - After editing a body by hand, run `$S/to_confluence.py --lint body.html`.
3. **Pick the layout for the reader, and keep it consistent.**
   - `--layout standard` (the default, `--content-width narrow`, 760px of content) for documents people read.
   - `wide` (960px) for dense tables.
   - `full` (`--content-width max`) only when asked, or for a wide dashboard.
   - The converter's `--layout` and twg's `--content-width` must match. Otherwise full-width tables spill past the text on a standard page.
4. **Size tables for the layout.**
   - In standard and wide, the converter scales each table's columns to fit; pass `--widths` so the scaling keeps your proportions.
   - Narrow columns (ids, boards, owners, dates) need 90 to 110px; at 84px "DEVOPS" still breaks mid-word.
   - Prose columns get the rest.
   - A dense table (many columns, long cells) can break out to 960px alone. In markdown, wrap it in `::: {data-layout=wide}` and `:::`; in HTML, use `<table data-layout="wide">` or a wrapping `<div data-layout="wide">`.
   - Keep simple tables at the text width.
5. **Every chart and screenshot is an attachment.**
   - Render SVG and Mermaid to PNG at 2x first (`references/charts.md`).
   - Figures default to the layout's content width (760, 960 or 1800px), so a 1000px diagram shrinks by about a quarter on a standard page.
   - A detailed diagram can break out to 960px: `![alt](a.png){data-layout=wide}`, or `data-layout="wide"` on the `<img>`. Simple diagrams stay at the text width.
   - A diagram that needs more room than that goes in an appendix, or attached as a file.
6. **A re-upload under the same file name gets a new `fileId`.** Rebuild the body and update the page, or the page keeps the old picture. `publish.py` does both on every run.
7. **Updates need a fresh snapshot token from `get --draft`, taken just before the update.** twg requires the draft read before updating a classic page; `--draft` covers pages and blogposts only, so read a live doc with a plain `get`. It nests the token differently per command, so search for it: `jq -r '[.. | objects | (.snapshotToken? // .snapshot?.token?) | select(. != null)] | first'`. A rename is `update --title` alone: don't resend the body.
8. **twg rejects some HTML:** `id` attributes and `<ac:...>` storage XML. The converter drops ids. A `validation_failed` reply names the offending tag.
9. **A write is not proof.** Measure the live page (`references/verify.md`) before saying it's published.
10. **Read twg JSON with `$S/twgj.sh <twg args>`.** twg may print a YAML summary whose `output_files.stdout` points to the JSON.

## Step by step (what publish.py does)

```bash
$S/markdown_to_html.sh report.md report.html
twg confluence content create --space-id <space-id> --title "<title>" --body "<p>Draft</p>" \
  --format html --ack-body-formats --content-width narrow -y -o json            # new page only
for f in charts/*.png; do $S/twgj.sh confluence content attachments upload --id "$PAGE" --file "$f" -y \
  | jq -r '.. | .fileId? // empty'; done   # media.json: {"charts/a.png": {"fileId": "..."}, "#svg-id": {...}}
python3 $S/to_confluence.py report.html --layout standard --page-id "$PAGE" --media media.json \
  --widths '{"Ticket": 90, "Summary": 480}' -o body.html
TOKEN=$($S/twgj.sh confluence content get --id "$PAGE" --draft | jq -r '[.. | objects | (.snapshotToken? // .snapshot?.token?) | select(. != null)] | first')
twg confluence content update --id "$PAGE" --snapshot-token "$TOKEN" --body-file body.html \
  --format html --ack-body-formats --content-width narrow -y
```

- **Widths:** map header text to px. A column you leave out gets a width from its longest cell, printed on stderr so you can pin it. On standard and wide pages the row is scaled to the content width.
- **Media keys:** an `<img src>` or its basename; an inline `<svg>` by `#id`, else `svg-1`, `svg-2` in page order. Native size comes from the PNG. Figures get the layout's pixel width (`--figure-width` overrides it).
- **Markup it writes:** no `id` attributes; paragraph text joined onto one line; `<strong>`/`<em>`; status spans as `data-type="status"` lozenges (green, yellow, red, neutral by class word); note or callout divs as `panel-info` (warning, error, success when the class says so); `language-*` kept only on code blocks; marks moved off inline `<code>`.

## Around the page

- **Order children:** `twg confluence content move <page-id> --before <sibling-id> -y` (or `--after`).
- **Jira follow-up:** `twg jira workitem comment create --issue-id <KEY> --body "<text>" --body-format markdown` (no `-y`). To move the ticket, `twg jira workitem transition --id <KEY>` lists the transitions, then add `--transition-id <id>`.
