# Tracking board

One HTML page per initiative (one or more missions that move together), so the operator and every later session can see missions, slices, decisions with their reasons, and open asks without re-reading transcripts. The data lives in `board.json`; `board.cjs` renders `index.html` from `template.html`; `server.cjs`, started by `serve.sh`, publishes the boards on the tailnet and carries the operator's notes back to the rig's human seat.

## When to offer it

When a rig or mission starts with more than one slice, or work will span sessions, ask once: "Track this on a board?" On yes, run `init` and put the URL in the mission `SPEC.md` Status section. On no, do nothing. Do not create a board for a one-slice fix.

## Where it lives

| Thing | Path or URL |
|---|---|
| Board files | `$OPENRIG_BOARDS_ROOT/<org>/<project>/<slug>/board.json` and `index.html` (default root `~/.share/openrig/boards`) |
| URL | `https://<machine>.<tailnet>.ts.net/boards/<org>/<project>/<slug>/` (tailnet only) |
| Slug | the mission codes or a short name: `m8-m9-routing-sms`, `m12-intake-v2` |
| Documents | `doc-<id>.html` beside `index.html`, one per `docs` entry, written by `render` |
| Extra pages | other HTML in the same folder (a current-state report, a diagram page), linked from `links` |

The boards root is a capture home (workspace `AGENTS.md`, File homes): it survives the rig but is not git. Decisions and outcomes still go to the mission `NOTES.md` and slice `PROGRESS.md`; the board mirrors them and links back.

## Commands

```bash
B="$HOME/skills/skills/openrig-workspace/references/tracking-board"
node "$B/board.cjs" init <org>/<project>/<slug> --title "<initiative>"   # board.json + index.html, prints the URL
node "$B/board.cjs" render <org>/<project>/<slug>                        # after every board.json edit
node "$B/board.cjs" new <org>/<project>/<slug> <type> <id> --title "<title>"   # start a document from its template, listed and rendered
node "$B/board.cjs" idea <org>/<project>/<slug> --feedback <batch id> --note <note id>   # add an idea note to the ideas document
node "$B/board.cjs" export <org>/<project>/<slug> <id> --html --root "$PROJECTS_ROOT"    # an agreed document as one standalone HTML file, behind the guard
node "$B/board.cjs" render --all                                          # re-render every board under the root (after a template or pele update)
node "$B/board.cjs" url <org>/<project>/<slug>
node "$B/board.cjs" login <org>/<project>/<slug>                         # one-time link that lets a browser send feedback
node "$B/board.cjs" list
node "$B/board.cjs" check <org>/<project>/<slug>                         # lint and parse every diagram, check every document, before render
node "$B/board.cjs" audit <org>/<project>/<slug> | --all [--json]       # is the board kept? exit 1 on a failure
bash "$B/serve.sh"                                                        # once per machine boot; idempotent
bash "$B/status.sh" --rig <rig> --project-dir <project dir> --missions <m8-x,m9-y> \
  --repo <owner/repo> --search "<TICKET-1> OR <TICKET-2> in:title"       # data for a periodic brief
```

`audit` fails a board on each of these. `render` warns on the first three only, so it never calls `rig` or runs pandoc for the audit, and it still writes the page:
- no `owner_seat`;
- feedback in `inbox`, or unfinished in `processing` (no `done` reply, status not done or aborted), for over 30 minutes;
- section text over `section_words_max` words, set in `<root>/.board-config.json` (default 3000);
- a `needs` ask starting with "Decide" whose `href` is neither `#dec-<id>` of an open decision row nor a document page (`doc-<id>.html`, whose question cards count as its open questions), so the Open decisions count never reads 0 while a decision waits;
- `updated` over 24 hours old while the owner seat's rig is running (`rig ps --json`);
- open decisions (`decide`) that differ in number from the project's open rows to a person (`*@external` in `rig queue list -A --json`). A row is the project's when it has the tag `project:<org>.<project>` or its summary starts with `<project>` or `<org>.<project>`. Set `OPENRIG_OPERATOR_QUEUE_HOST` to the host whose daemon holds those rows when it is not this one.
- a document whose header says `agreed` while it has an open question, or a sent note on it that is still open or detached (in `inbox`, or in `processing` with neither done nor aborted). Without pandoc its questions cannot be read, so it fails too. Notes not sent yet live only in the browser, so the check cannot count them.

When `rig` can't answer, the two checks that need it are skipped and the output says so.

`audit` also prints, without failing, a `note:` line per document (`<slug>: doc <id>: ...`) and one for the index (`<slug>: index: ...`) with notes sent as detached in unfinished feedback. For an `agreed` document it also prints the notes of a send the seat did not finish (status aborted), which were never applied: send them again or drop them. It counts the state the page gave each note when it was sent, not a fresh match against the document as it is now.

## board.json

| Key | Shape | Notes |
|---|---|---|
| `owner_seat` | string | the one seat that receives this board's feedback: the rig's human seat, e.g. `lead-human@<rig>`, or its only seat when the rig has no human seat; `init` fills it from `OPENRIG_SESSION_NAME` |
| `title`, `headline`, `phase`, `updated` | strings | `updated` in the operator's zone; headline in the brief's form (state, done/total, what waits) |
| `needs` | `[string \| {text, href, link?}]` | open asks for the operator; empty when none. An object adds a link to the detail (`#dec-<id>` for a decision row, a section `#<id>`, or a URL); `link` is the link text, default `details` |
| `missions` | `[{id, name, goal, status, slices: [{id, name, owner, status, progress, note, pr?, diagram?, signoff?}]}]` | status: `planned`, `doing`, `blocked`, `done`, `decide`; progress 0-100; `diagram` names a `diagrams` id drawn under the slice's note (a statechart, for example); `signoff` is `[[title, url]]`, what the asker approves on this slice (a question sheet, a mockup), shown as links under the note |
| `decisions` | `[{id, q, rec, status, why, evidence, decided, options?}]` | `C<n>` accepted, `Q<n>` or `R<n>` open (`decide`). Each row shows the id, a small status badge, the question and the recommendation on one line; opening it shows the recommendation, why and evidence |
| `log` | `[[when, what, evidence]]` | provider writes, merges, Jira edits, dispatches |
| `facts` | `[[fact, source]]` | what was read, with its source; newest first |
| `links` | `[[title, url]]` | consoles, PRs, tickets, docs |
| `sections` | `[{id, title, nav?, place?, html}]` | hand-written HTML cards (intent, design, knowledge references). `nav` is the short label in the rail and menu (set it when the title is long). `place`: omitted puts the card between the headline block and the missions (as before); `"after"` puts it right after the missions; `"bottom"` puts it after the decision log (risks). Tables in `html` become stacked rows on a phone when their first row is `<th>` cells. A `<p class="sub">` is muted small text |
| `diagrams` | `{id: "<Mermaid text>"}` | drawn by pele at render time into `<div data-diagram="id"></div>` placed in a section, or under a slice that names it; see Diagram conventions |
| `docs` | `[{id, src}]` | Markdown documents, each drawn as its own page `doc-<id>.html` in the board's shell; see Documents. `id` is lowercase letters, digits, `.`, `_` and `-`; `src` is the Markdown file, absolute or relative to the board folder |

## Reading the board

The page is built for a phone first and scales up; it needs no network beyond its own server (no CDN, no web fonts).

- **First screen.** Phase, title and headline (one or two lines on a wide screen), the Blocked, Open decisions and In progress counts with the overall bar, then one **Waiting on you** card, its header split into "<n> to do · <m> to decide". **To do** lists the asks, numbered, with their link on the right (a leading "Do:" is dropped; an ask longer than six lines has a Show more button). **To decide** lists the open decisions, then the open questions of the board's documents (each a link to its card). An ask that links to an open decision with `#dec-<id>` is that decision: it shows once, under To decide, and counts once. Each open decision shows its options as a radio list with the recommended one tagged, then a status line with four steps (open, picked, sent, recorded) and Reply: "Not sent yet" while its answer waits in Changes, "Sent" from Send until the seat records the decision. The Open decisions count links to that list. From 1024px a sticky section rail sits on the left, one line per entry with the full title as its tooltip (a section's `nav` is its short label); below that the top bar has a section menu. Drag the rail's right edge (or focus it and use the arrow keys, Shift for bigger steps, Home and End) to make it 200px to 480px wide, at most 40% of the window; Enter or a double-click goes back to 232px. At the widest, labels wrap instead of cutting off. The arrow at the top of the rail folds it to a slim strip, and the menu button opens the sections. Width and folding are kept for every board in that browser; phones and print ignore them.
- **Decisions** start closed: the id, the status badge, the question and the recommendation on one line. Opening one shows the full recommendation, why and evidence; a decision you open stays open on that board in that browser.
- **Long sections fold**, with native `details` (no script needed to open them). Three or more paragraphs that start with a bold dated label (`<p><b>Status (2026-11-07, 02:40Z, pm):</b> ...`, also `Update`, `Correction`, `Status update`) show the newest (the last written) at the top of the section, with the rest under a closed "Earlier updates (n)". A section still taller than about two screens shows its first screen and a "Show all" control. Prose, tables, code and lists in a section share one width.
- **Find things.** One search box covers slices, decisions, the done log and facts; the chips filter slices by status (All, Doing, Blocked, Decide for slices that need a decision, Done). The Blocked and In progress tiles set the same filter. Open missions are listed first and finished ones after them (board order within each group); done missions start collapsed; long lists (done log, decision log, facts, links) show their first rows and a "Show all" button, and search always looks at every row.
- **What changed.** The browser remembers what each board looked like at the end of the last visit (per board path, in `localStorage`). When `updated` moves on, slices, decisions, log rows and facts that are new or different get a dot, and a "N changed since your last visit" button and a Changed chip appear. Reloading inside the same visit, including the reload after the seat applies notes, keeps the dots. A note on a log row or a fact is keyed by the row's text (`l:<hash>` over its time and text, `f:<hash>` over the fact, `.2`, `.3` for a repeat), so a row added on top moves no note; when the row's text is edited or the row removed, the note is detached (listed in Changes, marking nothing) and kept again if the text comes back. Rows with the same text are twins: a note stores how many rows had its text, and when that number changes it is detached (never moved to the other twin) until the number is back. A note kept by an older board under a row's position (`l:3`) moves to the one row its label, and its quote if any, still fit, and is detached otherwise. `updated` also shows as relative time ("2 h ago") when it is in the `YYYY-MM-DD HH:MM` form.
- **Deep links.** `#dec-<id>` opens a decision, `#<slice id>` opens a slice and its note, `#m-<mission id>` opens a mission (the older `#mission-<n>`, counted in board order, still works), `#<section id>` scrolls to a section; a `needs` link uses any of them.
- **Theme and print.** Follows the system dark mode until the Theme button is used, then remembers the choice (`?theme=light|dark` overrides it for one load). Print opens every section on a light page. Without JavaScript the page shows a plain summary written at render time.
- **Links are checked.** Only `http(s)`, `mailto`, same-page anchors and relative paths become links, in `needs`, `pr`, `log` evidence and `links`; anything else is shown as text.
- **Errors.** Data that cannot be parsed shows an error card instead of a blank page; a section that fails to draw does not stop the rest.

## Documents

A plan, a design or a review that should read as a page, not a section card, is a Markdown file listed in `docs`. `render` converts each one with [pandoc](https://pandoc.org) and writes `doc-<id>.html` from the same `template.html`, so the page keeps the shell: theme, a section rail (a menu on phones) built from its `##` and `###` headings, a search over the document, the chat button and the Changes sheet. The index lists the documents in a **Documents** card after the headline block, with a rail entry.

On the index the rail is a tree, like a docs sidebar: the chevron beside Documents folds it open to its groups and pages, and the one beside Missions to each mission and its slices (a slice link opens its mission and shows the slice). Missions starts open, Documents and each mission closed. With two or more documents a document page reads like a book. Its rail (the menu on a phone) is titled Documents: Board overview, then every document in the Documents card's groups and order, with the open one marked and its `##` and `###` headings under it. A header's `nav` is the rail label; without one, a `Prefix: ` that every title in a group shares is left off, and the full title stays the tooltip. Each group folds the same way, open by default. Which branches are open is kept per board in that browser. Previous and Next under the document follow the same order. The document is one column of at most 960px beside the rail, and the board's own column stops at 1272px from 1500px; on a wide screen the room an open Changes sheet or chat takes is kept beside that column, never taken out of it. Reading material goes in `docs` from its Markdown: `check` names any other HTML file in the board folder (a hand-run pandoc page, say), apart from `export-<id>.html`.

- **Converting.** `pandoc -f gfm-raw_html+fenced_divs -t html5 --sandbox` with `markdown.lua`: GitHub Markdown (tables, task lists, footnotes, fenced code), no network and no file reads while converting. The gfm reader keeps raw HTML even with `-raw_html`, so the filter turns it into text; a link keeps its target only for `http(s)`, `mailto`, `#` anchors and relative paths; an image becomes a link to it, so the page fetches nothing when viewed. Output that still carries a script, an embed, an event handler or an image is refused. Heading ids get a `d-` prefix (`## Rollout` is `#d-rollout`, and a `[link](#rollout)` in the document follows it). A `:::` block other than a question card keeps its text and loses its id, classes and attributes.
- **Cache.** pandoc output is kept in `~/.cache/openrig-boards/pandoc/` (`$OPENRIG_BOARDS_CACHE` moves it, `off` turns it off), keyed by the pandoc version, the Lua filters and the document text, so a render converts only the documents that changed (a 29-document board: 10.7 s to 0.2 s). The server sends pages gzipped to browsers that accept it and answers an unchanged page with 304.
- **Header.** A document starts with a front-matter block that says what it is and how far along it is:

  ```markdown
  ---
  id: design-notes
  title: "Retry budget: design notes"
  type: design
  status: review
  stage: Discovery
  ---
  ```

  `id` is the `docs` entry's id. `type` is `idea`, `research`, `design`, `adr`, `decision-sheet`, `digest` or `spec`; `status` is `draft`, `review`, `agreed`, `published` or `superseded`. `title`, `nav` (a short rail label), `stage`, `publish` and `published` are optional (below, under **Publish**). Values are single plain or quoted values. `check` reports a missing header, a missing or unknown `id`, `type` or `status`, an unknown key and a list or nested value; `render` still draws such a document, as a draft, and prints the problem. The block is removed before pandoc sees the file.
- **Statuses.** The document bar shows the type and the status, and the index's Documents card groups the documents by `stage` (by `type` when none has a stage) with their status, a superseded one last. Only the questions of a `review` document are listed in Waiting on you; a draft's cards are answerable on its page. `audit` fails an `agreed` document with an open question or an open or detached sent note (above). The seat changes the status by editing the header, like the rest of the file.
- **Where notes live.** Until Send, only in the browser. Send writes the batch to `feedback/inbox/`; the bridge moves it to `feedback/processing/` and it stays there as the thread, with its state in `feedback/status/` and the seat's reply in `feedback/done/`. An `agreed` page says how many notes on it this browser has not sent, and how many from an aborted send were never applied.
- **Templates.** `board.cjs new <board> <type> <id> --title "..."` writes `<id>.md` beside `board.json` from `templates/<type>.md`, fills its header (`status: draft`), lists it in `docs` and renders. It refuses an unknown type, a listed id and an existing file. There is a template for `idea`, `research`, `design`, `adr`, `decision-sheet` and `digest` (a slice SPEC keeps the workspace's own shape), each a few short sections in a fixed order with one `TODO:` line saying what goes there. Replace them as you write: `check` reports `TODO:` lines (outside code blocks) once the document is past `draft`.
- **Ideas.** The board keeps one ideas document, `ideas.md` (doc id `ideas`). An **Idea** note, or a chat message the operator calls an idea, is added by the owner seat, never by the page:
  - `board.cjs idea <board> --feedback <batch id> --note <note id>` takes the note's words from the stored batch (in `feedback/inbox` or `processing`). For a chat message, `--chat <chat id> --text "<his sentences>"`; the text must be found in that message as he wrote it, and without `--text` the whole message is used. `--text` is refused with `--feedback`.
  - It creates `ideas.md` and its `docs` entry on first use, appends the idea and renders. The bridge prompt names the command when a batch holds an idea note.
  - `new` and `idea` write under a lock file in the board folder (`.board-write.lock`), reading `board.json` and `ideas.md` under it, so two runs at once each land. A live lock is waited on for 10 seconds; one older than 30 seconds is from a run that died and is taken over, with a message.
  - Each idea is one item, on one line (newlines and tabs become spaces), then three fields:

    ```markdown
    - Show each partner's retry budget on the board.
      - Date: 2026-12-17
      - From: note n3 in feedback 2026-12-17T14-20-00-000Z-aa11bb, on Design notes > Context > paragraph 1
      - Status: new
    ```

  - **From** is the idea's identity (`note <id> in feedback <id>, on <where>` or `chat <id>`): the command adds nothing when it is already there, so a batch delivered twice gives one idea.
  - **Status** is `new`, `taken up: [<title>](doc-<id>.html)` for a listed document, or `dropped: <why>`. The seat edits it by hand; `check` keeps the shape, and also names the same words given twice, so one can be dropped with a reason.
  - The Documents card shows "N new" on the ideas row.
- **Export.** `board.cjs export <board> <id> --html | --md [--out <file>] [--root <projects root>]` writes an `agreed` or `published` document as one HTML file, by default `export-<id>.html` beside `board.json` (so it opens at the board's URL), or with `--md` as a Markdown file for a repo, `export-<id>.md`. A relative `--out` stays inside the board folder; only an absolute one writes elsewhere. The file is written through `<file>.tmp`, created only if nothing is there yet, then renamed:
  - **Only a finished document.** It must also pass what `audit` checks for `agreed`: no open question, no open or detached sent note. Otherwise the export cannot run.
  - **One file that loads nothing.** Inline CSS, no script, a `Content-Security-Policy` of `default-src 'none'; style-src 'unsafe-inline'`, and print styles. The document's own `# ` heading is kept wherever it is; a document without one gets its title as the heading. A line with the type, status and the board's `updated` follows a heading that opens the page, else it comes first. Notes, chat, search and the board link are not in it. A link keeps its target only for `http(s)` and `#` anchors; another document, a file or `mailto` keeps its text. Each run of settled question cards becomes one decisions table (question, decision, date); who answered is left out. Tables scroll sideways on a phone.
  - **As Markdown** (`--md`): GitHub Markdown with no HTML in it (raw HTML stays text), under a header of `title`, `type` and `status`, then the document, with its title as a `# ` heading when it has none. The same link rule and decisions tables apply, and a code block keeps its language when that is one plain word (so a repo still draws a `mermaid` block).
  - **The guard, before anything is written.** gitleaks (`--redact`) for secrets, and `scripts/private-terms.cjs --shapes` for other organisations' names, people, hosts, private paths and emails, with the terms read at run time from the projects root (`--root`, else `$PROJECTS_ROOT`); the board's own `org` is allowed. It scans the source (with who answered dropped, as the export drops it), the file as written, and the file as read (for a page every entity decoded, with the title and each `href`, `src`, `title` and `alt` value; for Markdown its text with escapes and entities read), so what the render adds is checked too. Only gitleaks exit 0 with an empty report is clean; exit 1 is a leak even when its report cannot be read.
  - **A refusal** (exit 1) prints one line per hit on stderr, against the source where it can (`export refused: <src>:<line>:<col>: secret (gitleaks <rule>)`, `export refused: <src>:<line>: org "<name>"`, `... email`), then `export refused: N problem(s); nothing written`. A secret's text is never printed; an email or path is named by its shape only. Fix the source, never the export. These lines go to the terminal only, never into a board file or `feedback/`.
  - **It cannot run** (exit 2, `export cannot run: <why>; nothing written`) without gitleaks, pandoc or a projects root with records, for an id that is not a plain document id, an `--out` that leaves the board, a temp file already in the way, or a document that is not finished. Nothing is written, not even a temp file, in either case.
- **Publish.** The header says where a document may go and, once it has gone, where and when:
  - `publish: none`, `html`, `repo-docs <repo id> <path.md>` (a relative path of plain names), `wiki <wiki id> page <page id>`, or `wiki <wiki id> new <space id> [<parent id>]`. `check` keeps this shape. Whether that repo or wiki is the board's own org's is checked by whoever publishes it, against the org's records, before the export runs; the board itself sends nothing anywhere.
  - `published: <YYYY-MM-DD> <http(s) URL>` is written by `board.cjs published <board> <id> --where <url> [--date YYYY-MM-DD]`, which also sets `status: published`. The seat runs it once the target has taken the document: the pull request merged, or the wiki page is live after the operator's yes. A second run replaces the line. `audit` fails a `published` document without it (`doc_published`).
- **Reading.** The title is the header's `title`, else the document's first `# ` heading, else its id. Search shows the parts (from one heading to the next) that match. On a phone a table whose first row is headings becomes stacked rows, and a code block scrolls inside itself. Without JavaScript the page shows the document as rendered.
- **Notes on blocks.** Every heading, paragraph, list item, table body row, code block and quote is a note target, with Annotate on (tap or click, or select text to quote it) or a long press on a touch screen; a table stacked on a phone takes the long press too. The label is `<title> › <h2> › <h3> › paragraph 3`. The key is `doc:<doc id>/<h2 id>/<h3 id>/<type>#<hash>`: the type (`h`, `p`, `li`, `row`, `code`, `quote`, or `src` for a page without pandoc) and an FNV-1a hash of the block's text (whitespace collapsed); a second block of that type with the same text in that section gets `#<hash>.2`. A note also keeps its quote (the selection, or the block's text up to 300 characters) with 32 characters of document text on each side of the quote and of the block.
- **When the document changes.** Each time a document page loads, every note on that document is matched again (notes on the index or another document are left alone): **kept** (its key, or its text still in place: the same neighbours, or the same words around its quote), **moved** (its text found in exactly one block that is not in place), **edited** (a block with other text sits between its old neighbours in its section) or **detached** (anything else, including more than one place that fits). Blocks with the same text in one section are twins: a note on a twin is kept only while the section has as many twins as when it was written and the neighbours match, and when the number of copies of its text changes, it detaches. An edited, moved or detached note says so in the Changes sheet, and an edited or detached one shows the text it was written on. A detached note marks no block and is listed under "Detached"; it is never dropped and never pointed at another block. A note written with the older keys (`p3#<hash>`), or saved before notes kept their twin count, keeps its block only when the section has no twin of it and it is still in its old place (the old count, or its neighbours or quoted words); otherwise it detaches. The batch sends `key`, `state` and that quote with the label.
- **Changes since the last visit.** The browser keeps the block keys each document had at the last visit (up to 2000 per document, in `localStorage`; documents the board no longer lists are dropped; a stored value that is not a list of keys counts as no visit). On the next visit a block whose key is new, so a new block or one whose text changed, gets a dot in the left margin, and the document bar says "N changed, M removed since your last visit" and goes to the first one; a changed block counts as an edit of a block of its kind gone from its section, and the gone blocks left over are the removed ones. Reloads inside a visit keep the dots, and the first visit has none.
- **Question cards.** A seat asks what only the operator can decide with Plannotator's question syntax, so the file reads the same there:

  ```markdown
  :::question
  Which retry budget should the sync worker use?

  One noisy job should not starve the others.

   - [ ] Fixed per job - simple, no shared state
   - [ ] Shared per partner - bounded load on the partner

  Recommended: Shared per partner
  :::
  ```

  - `:::question` picks one, `:::question-multi` any number, `:::question-text` takes free text (so does a block with no choices). The first line is the question; other lines are context.
  - Choices are `- [ ] label` or `- [ ] label - why` (an em or en dash works too); with no task item, plain bullets are the choices. `Recommended: <label>` marks the recommendation (`A and B` on a multi question); without that line, a `(recommended)` marker on one label does. Other text after `Recommended:` shows as a suggested answer.
  - The card has a button per choice, an Other field and a note. The answer waits in Changes as a note of kind `answer` on the card's key (type `q`, hashed over the question only, so editing the choices keeps it) and goes with Send. After Send the card says "Sent: <answer>. Waiting for the seat."
  - The seat applies it by checking the choice (`- [x]`), or for free text by adding `Answer: <text>`, and adds `Answered: <who>, <YYYY-MM-DD>` from the batch's `who`. The card is then drawn settled, with who and when, and leaves "Waiting on you". The document page's bar says how many questions are open.
- **No pandoc.** `render` still writes the page, with the Markdown source as plain text under a "Renderer missing" notice, says so on stderr and exits 0. `check` exits 1, as it does for a missing source, an id listed twice, an id that is not a file-name word, or a document pandoc fails on. `render` skips a document with one of those problems and says why. Install pandoc 3 with the machine's package manager (`brew install pandoc`, `apt-get install pandoc`).
- `doc-*.html` belongs to `render`: it removes one whose document is no longer listed (or no longer renders), so name a hand-written page anything else.

## Feedback from the board

The operator turns on **Annotate** (pencil in the top bar, then the switch in the Changes sheet), taps a slice, a decision, a log row or a table row (or selects text in it first to quote it) and adds a note: change, comment, question or idea (see Ideas under Documents). On a touch screen, pressing and holding a row starts a note without turning Annotate on. The note box is modal like the Changes sheet (the page behind it is inert, Tab stays inside, focus returns when it closes). Below 1024px it fills the visible screen above the keyboard (the visual viewport): one header line with Cancel, the title and the row it is about, and Add note, then the kind selector and the textarea, which is focused when the box opens and keeps one height while typing. From 1024 to 1279px it is a bottom sheet on the keyboard that never covers its row (the page scrolls the row into view above it); from 1280px it sits in a side panel (below that, with the section rail shown, the content column would be under 400px wide next to a panel). An unsent note box and its text survive a reload, so a reload event from the seat does not lose a half-written note. Notes collect in the **Changes** sheet (a side panel from 1280px, shown while it has notes or is open) and stay in that browser until sent. The index and the board's document pages share one list, kept per board directory: a note made on another page names that page and links to it, and notes kept per page by an older board are folded in on the next visit. **Send feedback** posts them all as one batch; the board's owner seat receives them as one user message and applies them, and the page reloads with the update. A review can go out in parts: while Annotate is on, its bar has **Send (n)** too, and Send stays open while earlier batches are still with the seat (the server queues them and the seat takes them in order). The bar then says what is with the seat ("2 sent · seat working", from the thread, so it survives a reload) and opens the chat; a reply that arrives during a review does not open the chat by itself, it shows as "Reply ready" on the bar and as unread on the Chat button, which also carries a dot while anything sent is with the seat. The batch and the seat's reply show in the board chat (below). From 1024px the note box resizes both ways: drag the grip in its top-left corner (or focus it and use the arrow keys, Left and Up to grow, Shift for bigger steps); the textarea fills the box. The size, 300 by 220 at least and at most what the window allows, is kept for every board in that browser; Enter or a double-click on the grip goes back to the default. Phones ignore it.

**Options on open decisions.** A decision row may carry `options`: `[{id, text, rec?}]`. Each option is then a pick button in place of OK, in Open decisions and on the ask that links to the row; the one with `rec: true` is marked Recommended. A pick adds one `answer` note (choices `["<id>: <text>"]`, `recommended` as the option's `rec`); another pick replaces it and the same pick again takes it back. Write every option a person may choose into `options`, never only into `why`.

**Quick answers on open decisions.** Each decision with status `decide`, in Open decisions and on an ask that links to it with `#dec-<id>`, has **OK** and **Reply**, with or without Annotate. OK adds an `answer` note to Changes (choices `[rec]`, `recommended` true, anchor `Decision <id>: <q>`, no `key`), one per decision: a second tap removes it, and the button shows it is taken. Reply opens the note box on that decision. Send feedback sends them with the rest.

### Board chat

The bar's chat button (with an unread count) opens one thread per board, for a signed-in browser only: every sent notes batch (as one message with its rows) and every chat message, oldest first, each followed by the human seat's state (queued, delivered, working, done, stopped), its time, and its reply. Messages and replies render as safe markdown: paragraphs, bold, italic, inline code and code blocks, bullet and numbered lists, and `http(s)` links; everything else, raw HTML included, is shown as text. Each message has a Copy button.

- **Phone (below 1024px):** the chat fills the visible screen above the keyboard, with the board title and Close on top, the newest message at the bottom, and the composer docked on the keyboard. Its textarea grows to about 6 lines, then scrolls; Send keeps the keyboard open.
- **Desktop (1024px and up):** a right sidebar; Expand widens it to half the screen, then full width, and Collapse brings it back. Cmd/Ctrl+Enter sends.
- **From a row:** in a note box, the **Chat** kind moves the text to the chat composer with the row (and any quote) attached as context.
- **A board chat message is the operator's own word.** Only a listed tailnet login or the token cookie can send one, the same sign-in as feedback, so the human seat treats it as the operator speaking. Never add a login to `.board-owners` for anyone else.

```
browser ──POST feedback|chat─► server.cjs ──► feedback/inbox/<id>.json ──► board-bridge (Pi extension, owner seat)
   ▲                            │                                         └► pi.sendUserMessage(notes), followUp when busy
   ├──── GET thread ◄── inbox + processing, joined with status and done
   └──── events: status, reply, reload ◄── feedback/status, feedback/done, index.html ◄── the seat applies, renders, replies
```

- **Install once per machine:** the `board-bridge` Pi extension ships with the operator's dotfiles (`pi/.pi/agent/extensions/board-bridge.js`, linked by `make stow-pi`); `/reload` in the owner seat to load it. It serves only boards whose `owner_seat` is its seat, in a seat named `*-human@*`, or in any seat whose rig has no human seat (read from `rig ps` every few minutes; if that read fails, it serves nothing), and finds `board.cjs` through `$OPENRIG_BOARD_CLI`, `~/skills`, or the installed skill.
- **Three ways to sign in** (without one, the page is read-only):
  - **Tailnet identity:** open the board through its tailnet address. `tailscale serve` adds `Tailscale-User-Login` to each request; a login listed in `<root>/.board-owners` (one per line, `#` comments, mode 600) is signed in, and the page says "Connected as <name>". The operator adds his own login to that file on each host; no login is ever written into this skill. A missing or empty list, or one that others can read or write, means token only.
  - **On the board's own machine:** open `http://127.0.0.1:<port>/<org>/<project>/<slug>/` (port 47320 by default). A same-origin browser request to the loopback address itself, with no `X-Forwarded-*` or `Tailscale-*` header, is signed in, and the page says "Connected as this machine".
  - **Token link, once per browser:** open the URL from `board.cjs login`. The server sets an HttpOnly, SameSite=Strict cookie and drops the token from the address. The token is `<root>/.board-token` (mode 600); deleting it and restarting the server logs every browser out.
  - **Threat model:** `tailscale serve` strips `Tailscale-User-*` headers a client sent and sets them for every tailnet user, including devices shared in, which is why the list exists. A process on the same machine could send the header to the loopback port, but it can already write `feedback/inbox` on disk, so this adds no local exposure; the server binds loopback only and is never published with Funnel. The same holds for the local sign-in: another site's page sends `Sec-Fetch-Site: cross-site`, a DNS-rebound name fails the `Host` check, and a request through `tailscale serve` carries `X-Forwarded-For`, so only a browser tab on the board's own address passes.
- **Items in `feedback/inbox`:** a notes batch is `{id, board, received_at, notes: [{id, kind, anchor, quote, text, key?, state?, choices?, other?, free?, recommended?}], who?}`, where `key` is a document block's key (see Documents), kept only in its exact form and at most 300 characters, and `state` is `kept`, `edited`, `moved` or `detached`; an `answer` carries `choices` (up to 20 labels), `other`, `free` (the question takes free text) and `recommended` (the pick is exactly the recommendation), and one with no choice, Other or note is dropped; `who` is the signed-in name (from the tailnet or "this machine", never from the request); anything else is dropped from the note; a chat message is `{id, board, received_at, kind: "chat", text, anchor?, quote?, who?}`. Ids sort in send order and the bridge delivers in that order. It keeps delivered items in `processing/`, which is where the thread reads them from.
- **The seat's reply** to notes ends with one line per note: `<note id>: applied | deferred | needs you - <why>`. Applying a note follows the normal rules: records in git, build work to the rig's owner seat, `render` at the end.
- **Live updates** are server-sent events (`/events`): one-way and reconnecting, so no WebSocket is needed. `status` and `reply` go to signed-in browsers only; `reload` goes to every open page.
- `feedback/` keeps every batch (`inbox`, `processing`, `status`, `done`) as the audit trail; it is never served.

## Diagram conventions

Every board uses one palette, defined once in `template.html`. A diagram names roles, never colors, so the same thing looks the same on every board and the colors can change in one place. `board.cjs check` rejects `classDef`, `style`, `linkStyle`, `fill:`, `rgb(...)` and `click` in diagrams, any role not in this table, a slice `diagram` that names no diagram, and a diagram placed twice (a section and a slice, say), whose second drawing would repeat its SVG ids (a statechart's own marks are mapped first, below).

| Role | Color | Flowchart | Sequence participant |
|---|---|---|---|
| `ours` | blue | `A["Checkout"]:::ours`, or `class A,B ours` | `participant P@{ "type": "control" } as Checkout` |
| `provider` | purple | third-party platform: `:::provider` | `participant R@{ "type": "boundary" } as Retell` |
| `person` | amber | a phone or a person: `:::person` | `actor L as Lead` |
| `store` | gray | database, bucket, ledger: `:::store` | `participant D@{ "type": "database" } as DB` (also `queue`) |
| `legacy` | dashed gray | what is being replaced: `:::legacy` | - |
| `risk` | red | a failure path: `:::risk` | `critical <label> ... end` frame |
| `done` | green | proven or shipped: `:::done` | - |

- Subgraphs take a role with `class <subgraph-id> <role>` (not `subgraph X:::role`).
- A statechart from the `statechart` skill goes in as written. `render` and `check` map its phase colors to roles (blue `ours`, orange `person`, purple `provider`, yellow `store`, teal `done`, tan `legacy`, pink `ours`) and `breaks` and `mayBreak` to `risk`, and drop its two `classDef` lines; `bugPath` (a state on the shortest path to a bug) gets a thick red border and `repeats` a dashed one. Its own Legend block names the phases. Any other `classDef` is still rejected.
- Edges: `-->` a call, `-.->` a callback, webhook or config write, `==>` the critical path.
- Each diagram gets a legend of the roles it uses, under it, automatically.
- Requires pele 1.13 or later: roles are CSS classes on the rendered SVG, recolored through pele's own variables (they follow the light and dark theme).
- Drawing happens in `board.cjs render`, on the machine that renders, with [pele](https://github.com/obsidianmd/pele) from `$PELE_DIR` (default `~/.cache/openrig-boards`; `npm install --prefix ~/.cache/openrig-boards pele@1.13.0`). The page carries the finished SVG, so the viewer needs no network. A flowchart written `LR` or `RL` is also drawn top-down for narrow screens. A diagram pele cannot draw, or a render without pele, shows its source text instead (and `render` says so on stderr). Each diagram has a Full size button and a collapsible source, which is also its text alternative.

## Changing the template

`template.html` is one file: a token block (`--tb-*` and `--role-*` custom properties, the names the board index page copies), the shell and board CSS, and the page script. Keep the token names; a value change goes in both dark blocks.

```bash
node --test skills/openrig-workspace/references/tracking-board/tests/board.test.cjs   # render contract, helpers, tokens, contrast
node skills/openrig-workspace/references/tracking-board/tests/rail.check.cjs         # resizable rail in headless Chrome (local)
```

The browser checks run headless Chrome on this machine (Node 22; the document ones need pandoc) and exit 0 when everything holds. Run them from `references/tracking-board/`; `--shots --out <dir>` writes captures where a check takes them:

- `tests/layout.check.cjs`: the board layout at 390, 768, 1024 and 1440.
- `tests/rail.check.cjs`: the resizable section rail.
- `tests/mobile-chat.check.cjs`: the board chat on a phone, against a real `server.cjs` with a seeded thread.
- `tests/mobile-composer.check.cjs <rendered index.html or doc-<id>.html>`: the phone note box with the keyboard simulated.
- `tests/book.check.cjs`: documents as a book: the rail by stage with the open document's headings, labels, Previous and Next, the column width, the phone menu, a one-document board, wide screens with the sheet and chat open, and `check` naming stray HTML.
- `tests/note-resize.check.cjs`: the resizable note box: drag, limits, keys, reload, 1100 wide, and none on a phone.
- `tests/doc-notes.check.cjs`: notes on document blocks: one batch per board, no loss on a failed write, and the kept, edited, moved and detached states after the document changes.
- `tests/questions.check.cjs`: question cards: the open questions in Waiting on you, answering and sending, and the settled card after the seat checks a choice; OK and Reply on open decisions.
- `tests/export.check.cjs`: an export opened from disk makes no request, runs no script and fits 1440 and 390; in print it fits A4 and US Letter, and both PDFs print.
- `tests/ideas.check.cjs`: an Idea note from a document page to the inbox, `board.cjs idea`, the ideas row's "1 new" and the item on its page, and the five note kinds on one line on a phone.
- `tests/lifecycle.check.cjs`: document headers: the Documents card grouped by stage with statuses, Waiting on you from review documents only, and the agreed page's unsent and aborted notes.
- `tests/index-keys.check.cjs`: index notes keyed by row text (rows added above, twins, old position keys, no loss), fact change dots, and the change dots and bar count on a document between visits.

- `fixtures/board.json` is the synthetic board (a done mission, mixed statuses, open and accepted decisions, a long log, facts, links, a diagram, a slice with a statechart, a risks table, one document); `fixtures/design-notes.md` is that document (headings, a wide table, a long code block); `fixtures/empty.json` is what `init` writes. Never put a real board in the repo. `fixtures/long.json` is a long synthetic board for the layout check.
- Render a fixture into a scratch root and serve it to look at it: `OPENRIG_BOARDS_ROOT=<scratch> node board.cjs render --all`, then `OPENRIG_BOARDS_ROOT=<scratch> OPENRIG_BOARDS_PORT=<free port> node server.cjs`. Check 390, 768 and 1440 wide, light and dark, the Changes sheet, a note box, and one feedback round trip. For the phone note box run `node tests/mobile-composer.check.cjs <rendered index.html> [--shots --out <dir>]`: headless Chrome with the iOS keyboard simulated, asserting every frame while a note is typed. For the layout run `node tests/layout.check.cjs [--shots --out <dir>]`: it renders `fixtures/board.json` and `fixtures/long.json` (a long board: 9 open decisions, a section with 8 dated updates, long section titles) at 390, 768, 1024 and 1440 and checks the lead area, Waiting on you, decisions, section width and folds, the rail, the headline and the Documents card; it also renders the fixture document with pandoc and without it and checks, at the same widths, that nothing is wider than the screen, the table stacks on a phone, the code block scrolls inside itself, the shell is there with a rail entry per heading, search works, and the page fetched nothing. For notes on a document run `node tests/doc-notes.check.cjs [--shots --out <dir>]`: a scratch server, a note on a table row sent to `feedback/inbox` with its key and label, the Chat kind from a block, and long presses on a phone (needs pandoc); `mobile-composer.check.cjs` also takes a rendered `doc-<id>.html`. For the chat run `node tests/mobile-chat.check.cjs [--shots --out <dir>]`: it starts its own server on a scratch root and checks the phone chat frame by frame while typing, plus the desktop sidebar sizes, Cmd/Ctrl+Enter and the unread count. `?now=<ISO time>` fixes the clock for captures.
- The page's pure helpers sit between `tb:helpers:start` and `tb:helpers:end` in the script so the tests can load them without a DOM.

## Rules

- Update on events (a decision, a slice state change, a merge, a provider write), then `render`. Do not rewrite it every turn.
- Every number on the board comes from a source read that turn; unknown is `?`.
- No secrets, tokens or client data. Personal phone numbers only when the operator asked for them on the board; git records keep the last 4 digits.
- Diagrams use Mermaid syntax rendered by [pele](https://github.com/obsidianmd/pele). A `;` ends a statement in Mermaid, so never put one inside a sequence-diagram note or message; a diagram that fails to parse shows its source text instead.
- The tailnet URL does not load on the serving machine itself; check there with `http://127.0.0.1:<port>/<org>/<project>/<slug>/`.
- Periodic briefs (when the operator asks for one every N minutes): run `status.sh`, update the board's slices and `log`, render, then send the brief with the board link.
- When the initiative ends, set every mission's status, keep the folder, and leave the URL working.
