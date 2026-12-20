#!/usr/bin/env node
// Tracking boards: one HTML page per initiative, rendered from board.json.
//   board.cjs init <org>/<project>/<slug> [--title "..."]   create board.json and index.html
//   board.cjs new <org>/<project>/<slug> <type> <id> [--title "..."]  start doc <id> from templates/<type>.md, list it
//   board.cjs idea <org>/<project>/<slug> --feedback <batch id> --note <note id> | --chat <chat id> [--text "..."]
//                                                            add the operator's idea to the board's ideas document
//   board.cjs export <org>/<project>/<slug> <id> --html | --md [--out <file>] [--root <projects root>]
//                                                            an agreed document as one standalone HTML file, or as Markdown
//                                                            for a repo, after a guard that fails closed (export.cjs);
//                                                            exit 1 refused, 2 cannot run
//   board.cjs published <org>/<project>/<slug> <id> --where <url> [--date YYYY-MM-DD]
//                                                            the document went out: status published, and where and when
//   board.cjs render <org>/<project>/<slug> | <dir>          rebuild index.html from board.json
//   board.cjs render --all                                   rebuild every board under the root
//   board.cjs url <org>/<project>/<slug>                     print the tailnet URL
//   board.cjs login <org>/<project>/<slug>                   print the one-time login URL (lets that browser send feedback)
//   board.cjs list                                           list boards with their headline
//   board.cjs check <org>/<project>/<slug>                   lint diagrams against the conventions; parse them with pele
//                                                            when it is installed ($PELE_DIR, default ~/.cache/openrig-boards);
//                                                            check every document: id, source, pandoc present and converting
//   board.cjs audit <org>/<project>/<slug> | --all [--json] check a board is kept: owner_seat set, no feedback stuck over
//                                                            30 min, updated within 24h while its rig runs, section words
//                                                            under the cap, open decisions equal to the project's open
//                                                            operator rows. Exit 1 on a failure. render warns on the
//                                                            local three (no rig call) and never blocks.
// render draws each diagram with pele into the page (no CDN at view time); without pele the page shows the diagram source.
// Each document in `docs` becomes doc-<id>.html in the same shell, its Markdown converted by pandoc (markdown.cjs);
// without pandoc that page shows the source as plain text with a notice.
// Root: $OPENRIG_BOARDS_ROOT (default ~/.share/openrig/boards). URL base: $OPENRIG_BOARDS_URL, else the
// tailnet name from `tailscale status --json` plus /boards (see serve.sh).
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { markdown, markdownExport, docTitle, docHeader } = require("./markdown.cjs");
const { page: exportPage, mdFile, guard } = require("./export.cjs");
const { IDEAS_ID, ideasHead, oneLine, idRe, parseIdeas, ideaItem, sourceOf, realDate } = require("./ideas.cjs");

const root = process.env.OPENRIG_BOARDS_ROOT || path.join(os.homedir(), ".share", "openrig", "boards");
const template = path.join(__dirname, "template.html");
const slugRe = /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/;

function die(msg) { console.error(`board: ${msg}`); process.exit(2); }

function boardDir(arg) {
  if (!arg) die("give <org>/<project>/<slug> or a board directory");
  if (fs.existsSync(path.join(arg, "board.json"))) return path.resolve(arg);
  if (!slugRe.test(arg)) die(`not <org>/<project>/<slug> (lowercase, digits, . _ -): ${arg}`);
  return path.join(root, arg);
}

function now() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const escHtml = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadPele() {
  const peleDir = process.env.PELE_DIR || path.join(os.homedir(), ".cache", "openrig-boards");
  try { return require(require.resolve("pele", { paths: [peleDir, __dirname] })); } catch { return null; }
}

// pele output is trusted markup, but a diagram is board text: drop anything that could run, keep only safe links,
// and give every id a prefix so two diagrams (or the wide and tall variants of one) never share a marker id.
function cleanSvg(svg, prefix) {
  const safe = u => /^(#|https?:|mailto:)/i.test(u.trim());
  let out = svg.replace(/\s(?:xlink:)?href="([^"]*)"/gi, (m, u) => (safe(u) ? m : ""));
  if (/<script|<foreignObject|\son[a-z]+\s*=/i.test(out)) return null;
  const ids = [...out.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  for (const id of ids) {
    out = out.split(` id="${id}"`).join(` id="${prefix}${id}"`).split(`url(#${id})`).join(`url(#${prefix}${id})`)
      .split(`href="#${id}"`).join(`href="#${prefix}${id}"`);
  }
  return out;
}

// A statechart from the statechart skill colors states by phase (its view's color classes) and marks broken states
// with a classDef. On a board it takes the role palette: phases map to roles, breaks and mayBreak to risk, and the
// classDef lines go. bugPath and repeats stay as marks the template draws. board.json keeps the chart as written.
const PHASE_ROLE = { blue: "ours", orange: "person", purple: "provider", yellow: "store", teal: "done", tan: "legacy", pink: "ours", breaks: "risk", mayBreak: "risk" };
const STATE_MARKS = ["bugPath", "repeats"];
const isStatechart = src => /^\s*stateDiagram(?:-v2)?\s*$/m.test(src);
function boardSource(src) {
  if (!isStatechart(src)) return src;
  return src.split("\n").filter(l => !/^\s*classDef\s+(?:breaks|mayBreak)\s/.test(l))
    .map(l => l.replace(/^(\s*class\s+[\w,]+\s+)(\w+)\s*$/, (_, head, c) => head + (PHASE_ROLE[c] || c))).join("\n");
}

// Wide flowcharts (LR, RL) get a second, top-down drawing for phones.
function prerender(data) {
  const diagrams = data.diagrams || {}, out = {};
  const ids = Object.keys(diagrams);
  if (!ids.length) return { out, missing: false, failed: [] };
  const pele = loadPele();
  if (!pele) return { out, missing: true, failed: [] };
  const failed = [];
  ids.forEach((id, i) => {
    const src = boardSource(String(diagrams[id] || ""));
    try {
      const svg = cleanSvg(pele.render(src).svg, `d${i}w-`);
      if (!svg) throw new Error("diagram markup was refused");
      const flip = /^(\s*(?:flowchart|graph)\s+)(?:LR|RL)\b/;
      out[id] = { svg };
      if (flip.test(src)) {
        const tall = cleanSvg(pele.render(src.replace(flip, "$1TB")).svg, `d${i}t-`);
        if (tall) out[id].tall = tall;
      }
    } catch (e) { failed.push(`${id}: ${String(e.message).split("\n")[0]}`); }
  });
  return { out, missing: false, failed };
}

// Plain-text summary for readers without JavaScript, filled into <noscript id="summary"> at render time.
function summary(data, docs = []) {
  const needs = (data.needs || []).map(n => (typeof n === "string" ? n : (n && n.text) || "")).filter(Boolean);
  const slices = (data.missions || []).flatMap(m => m.slices || []);
  const open = (data.decisions || []).filter(d => d.status !== "accepted");
  const lines = [
    `<h1>${escHtml(data.title)}</h1>`,
    data.headline ? `<p><b>${escHtml(data.headline)}</b></p>` : "",
    `<p>${escHtml([data.phase, data.updated && `updated ${data.updated}`].filter(Boolean).join(", "))}</p>`,
    `<h2>Needs you</h2>${needs.length ? `<ol>${needs.map(n => `<li>${escHtml(n)}</li>`).join("")}</ol>` : "<p>Nothing is waiting on you.</p>"}`,
    `<h2>Open decisions</h2>${open.length ? `<ul>${open.map(d => `<li>${escHtml(d.id)}: ${escHtml(d.q)} Recommended: ${escHtml(d.rec)}</li>`).join("")}</ul>` : "<p>None.</p>"}`,
    docs.length ? `<h2>Documents</h2><ul>${docs.map(d => `<li><a href="${escHtml(d.href)}">${escHtml(d.title)}</a>${` (${[d.type, d.status, d.questions && `${d.questions.length} open question${d.questions.length === 1 ? "" : "s"}`].filter(Boolean).join(", ")})`}</li>`).join("")}</ul>` : "",
    `<h2>Missions</h2><ul>${(data.missions || []).map(m => `<li>${escHtml(m.id)} ${escHtml(m.name)}: ${escHtml(m.status)}, ${(m.slices || []).filter(s => s.status === "done").length}/${(m.slices || []).length} slices done</li>`).join("")}</ul>`,
    `<p>${slices.length} slices in all. JavaScript is needed for the full board; board.json beside this file has every row.</p>`,
  ];
  return `<div class="card plain">${lines.join("")}</div>`;
}

// ---- audit: is the board kept? -----------------------------------------------------------------------------------
// Rig facts come from the rig CLI: `rig ps --json` (running rigs) and `rig queue list -A --json` (open rows to a person,
// `*@external`; --limit, as the default is 100 rows), read once per run. $OPENRIG_OPERATOR_QUEUE_HOST names the host whose daemon holds the operator's rows
// (where the org seats run); unset reads this host. If rig cannot answer, the two checks that need it are skipped, with a note.
// The section-word cap is `section_words_max` in <root>/.board-config.json (default 3000).
const FEEDBACK_MAX_MIN = 30, STALE_MAX_H = 24, SECTION_WORDS_DEFAULT = 3000;
const clock = () => (process.env.OPENRIG_BOARDS_NOW ? new Date(process.env.OPENRIG_BOARDS_NOW) : new Date());
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
let rigFacts;
function rigState() {
  if (rigFacts) return rigFacts;
  const rig = args => JSON.parse(execFileSync("rig", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30000 }));
  rigFacts = { notes: [] };
  try {
    rigFacts.running = new Set(rig(["ps", "--json"]).filter(r => r.status === "running").map(r => r.name));
  } catch { rigFacts.notes.push("rig ps failed: the stale check is skipped"); }
  const host = process.env.OPENRIG_OPERATOR_QUEUE_HOST;
  try {
    rigFacts.rows = rig(["queue", "list", "-A", "--json", "--limit", "100000", ...(host ? ["--host", host] : [])])
      .filter(q => /@external$/.test(q.destinationSession || "") && ["pending", "in-progress", "blocked"].includes(q.state));
  } catch { rigFacts.notes.push(`rig queue list${host ? ` --host ${host}` : ""} failed: the decisions check is skipped`); }
  return rigFacts;
}
const words = html => String(html || "").replace(/<[^>]*>/g, " ").replace(/&[#\w]+;/g, " ").split(/\s+/).filter(Boolean).length;
const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The feedback batches the seat has not finished: in inbox/, or in processing/ and neither done nor aborted.
function* unfinished(dir) {
  const fb = path.join(dir, "feedback");
  for (const sub of ["inbox", "processing"]) {
    const d = path.join(fb, sub);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter(n => n.endsWith(".json"))) {
      let item, at; // the bridge moves files out of inbox/ while this runs: one gone since readdir is skipped, not counted
      try { item = readJson(path.join(d, f)) || {}; at = new Date(item.received_at || fs.statSync(path.join(d, f)).mtime); } catch { continue; }
      const state = (readJson(path.join(fb, "status", f)) || {}).state;
      if (sub === "processing" && (fs.existsSync(path.join(fb, "done", f)) || ["done", "aborted"].includes(state))) continue;
      yield { sub, f, at, item };
    }
  }
}
// Notes sent as detached (their block or row gone) in unfinished batches, per document and for the index (a note sent
// with no document key). The state is the page's when the note was sent, not a fresh match against the board now.
function detachedNotes(slug, dir) {
  const per = Object.create(null);
  for (const { item } of unfinished(dir)) {
    for (const n of Array.isArray(item.notes) ? item.notes : []) {
      if (n.state !== "detached") continue;
      const id = (/^doc:([^/]+)\//.exec(n.key || "") || [])[1], where = id ? `doc ${id}` : "index";
      per[where] = (per[where] || 0) + 1;
    }
  }
  return Object.entries(per).map(([where, n]) => `${slug}: ${where}: ${n} note${n === 1 ? "" : "s"} detached in unfinished feedback (the state when sent)`);
}

// Sent notes per document (a note belongs to doc <id> by its key, doc:<id>/...): open and detached in unfinished batches,
// and aborted in batches the seat did not finish (status aborted), whose notes were never applied. Notes not sent yet
// live only in the browser, so nothing here counts them.
function docNoteCounts(dir) {
  const per = Object.create(null), add = (n, what) => {
    const id = (/^doc:([^/]+)\//.exec((n && n.key) || "") || [])[1];
    if (id) (per[id] = per[id] || { open: 0, detached: 0, aborted: 0 })[what]++;
  };
  const notesOf = item => (Array.isArray(item && item.notes) ? item.notes : []);
  for (const { item } of unfinished(dir)) for (const n of notesOf(item)) add(n, n.state === "detached" ? "detached" : "open");
  const proc = path.join(dir, "feedback", "processing");
  for (const f of fs.existsSync(proc) ? fs.readdirSync(proc).filter(n => n.endsWith(".json")) : []) {
    if ((readJson(path.join(dir, "feedback", "status", f)) || {}).state !== "aborted") continue;
    for (const n of notesOf(readJson(path.join(proc, f)))) add(n, "aborted");
  }
  return per;
}
const counted = (n, what) => `${n} ${what}${n === 1 ? "" : "s"}`;
// Agreed documents with notes from an aborted send: a note line, never a failure, so they cannot sit unseen.
function abortedNotes(slug, dir) {
  const counts = docNoteCounts(dir), { docs } = readDocs(JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8")), dir);
  return docs.filter(d => d.status === "agreed" && (counts[d.id] || {}).aborted)
    .map(d => `${slug}: doc ${d.id}: ${counted(counts[d.id].aborted, "note")} from an unfinished send never applied: send them again or drop them`);
}

// withRig false (render): only the quick local checks, with no rig call and no pandoc run, so a render stays fast and
// quiet. doc_agreed is audit's alone.
function auditBoard(slug, dir, withRig = true) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8"));
  const [org, project] = [data.org || slug.split("/")[0], data.project || slug.split("/")[1]];
  const out = [], fail = (check, message) => out.push({ board: slug, check, message });
  const now = clock(), facts = withRig ? rigState() : {};
  if (!String(data.owner_seat || "").trim()) fail("owner_seat", "no owner_seat: feedback from this board reaches no seat");
  const openIds = new Set((data.decisions || []).filter(d => d.status === "decide").map(d => d.id));
  for (const n of data.needs || []) {
    const text = typeof n === "string" ? n : (n && n.text) || "", href = (n && n.href) || "";
    const ok = openIds.has(href.replace(/^#dec-/, "")) || /^doc-[a-z0-9._-]+\.html$/.test(href); // a document's question cards count as its open questions
    if (/^decide\b/i.test(text) && !ok)
      fail("needs_decision", `ask "${text.slice(0, 60)}" links to no open decision row: add one (status decide) and link it with #dec-<id>`);
  }
  for (const { sub, f, at } of unfinished(dir)) {
    const min = Math.round((now - at) / 60000);
    if (min > FEEDBACK_MAX_MIN) fail("feedback", `${sub}/${f} unfinished for ${min} min (over ${FEEDBACK_MAX_MIN})`);
  }
  const rig = String(data.owner_seat || "").split("@")[1];
  if (facts.running && rig && facts.running.has(rig) && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(data.updated || "")) {
    const h = (now - new Date(`${data.updated.replace(" ", "T")}:00`)) / 3600000;
    if (h > STALE_MAX_H) fail("stale", `updated ${data.updated}, ${Math.round(h)}h ago, while rig ${rig} is running`);
  }
  const cap = Number((readJson(path.join(root, ".board-config.json")) || {}).section_words_max) || SECTION_WORDS_DEFAULT;
  const n = (data.sections || []).reduce((sum, s) => sum + words(s.html), 0);
  if (n > cap) fail("section_words", `sections hold ${n} words, over the cap ${cap}`);
  // An agreed document may not have an open question or an open or detached sent note. Without a renderer its questions
  // cannot be read, so it fails closed.
  const counts = withRig ? docNoteCounts(dir) : {};
  for (const d of withRig ? readDocs(data, dir).docs.filter(x => x.status === "agreed") : []) {
    const out = markdown(d.text), c = counts[d.id] || {}, q = out.fallback ? 0 : openQuestions(out.html).length;
    const parts = [q && counted(q, "open question"), c.open && counted(c.open, "open note"), c.detached && counted(c.detached, "detached note")].filter(Boolean);
    if (out.fallback) fail("doc_agreed", `doc ${d.id} is agreed, but its questions cannot be checked: ${out.reason}${parts.length ? `; it has ${parts.join(", ")}` : ""}`);
    else if (parts.length) fail("doc_agreed", `doc ${d.id} is agreed with ${parts.join(", ")}`);
  }
  for (const d of withRig ? readDocs(data, dir).docs.filter(x => x.status === "published" && !x.published) : [])
    fail("doc_published", `doc ${d.id} is published but says nothing of where or when: board.cjs published <board> ${d.id} --where <url>`);
  if (facts.rows) {
    const prefix = new RegExp(`^(?:${escRe(org)}\\.)?${escRe(project)}(?![a-z0-9._-])`, "i");
    const mine = facts.rows.filter(q => (q.tags || []).includes(`project:${org}.${project}`) || prefix.test(q.summary || ""));
    const open = (data.decisions || []).filter(d => d.status === "decide").length; // README: Q/R open is "decide"
    if (open !== mine.length) fail("decisions", `${open} open decision(s) on the board, ${mine.length} open operator row(s) for ${org}.${project}${mine.length ? `: ${mine.map(q => q.qitemId).join(", ")}` : ""}`);
  }
  return out;
}

function audit(list, json) {
  const failures = list.flatMap(({ slug, dir }) => { try { return auditBoard(slug, dir); } catch (e) { return [{ board: slug, check: "read", message: e.message }]; } });
  const notes = [...rigState().notes, ...list.flatMap(({ slug, dir }) => { try { return [...detachedNotes(slug, dir), ...abortedNotes(slug, dir)]; } catch { return []; } })];
  if (json) console.log(JSON.stringify({ boards: list.length, failures, notes }, null, 2));
  else {
    for (const f of failures) console.log(`FAIL ${f.board} ${f.check}: ${f.message}`);
    for (const nt of notes) console.log(`note: ${nt}`);
    console.log(`audit: ${list.length} board(s), ${failures.length} failure(s)`);
  }
  process.exit(failures.length ? 1 : 0);
}

const slugOf = dir => path.relative(root, dir).split(path.sep).join("/");

// The template filled with one page's data and its no-JavaScript text.
function page(embedded, noscript) {
  // \u003c keeps "</script>" and "<!--" inside the data from ending or confusing the script element.
  const json = JSON.stringify(embedded, null, 2).replace(/</g, "\\u003c");
  return fs.readFileSync(template, "utf8").replace("__BOARD_JSON__", () => json).replace(/<noscript id="summary">[\s\S]*?<\/noscript>/, () => `<noscript id="summary">${noscript}</noscript>`);
}

// A document's header (README "Documents"): id, title, type, status, and optional stage, publish (where it may go) and
// published (where and when it went).
const DOC_TYPES = ["idea", "research", "design", "adr", "decision-sheet", "digest", "spec"];
const DOC_STATUSES = ["draft", "review", "agreed", "published", "superseded"];
const HEADER_KEYS = new Set(["id", "title", "nav", "type", "status", "stage", "publish", "published"]);
// publish: none | html | repo-docs <repo id> <path.md> | wiki <wiki id> page <page id> | wiki <wiki id> new <space id>
// [<parent id>]. Only the shape is checked here; whether the repo or wiki is the board org's own is the publisher's check.
const plainId = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
function publishProblem(value) {
  const w = String(value).trim().split(/\s+/), [kind] = w;
  if (["none", "html"].includes(kind)) return w.length === 1 ? "" : `publish ${kind} takes nothing after it`;
  if (kind === "repo-docs") {
    if (w.length !== 3 || !plainId.test(w[1])) return "publish repo-docs needs a repo id and a path: repo-docs <repo> <path.md>";
    const parts = w[2].split("/");
    return /\.md$/.test(w[2]) && parts.every(x => plainId.test(x)) ? "" : `publish repo-docs path ${w[2]} is not a relative .md path of plain names`;
  }
  if (kind === "wiki") {
    const shape = (w[2] === "page" && w.length === 4) || (w[2] === "new" && [4, 5].includes(w.length));
    return shape && w.slice(1).every((x, i) => i === 1 || plainId.test(x)) ? "" : "publish wiki needs: wiki <wiki> page <page id>, or wiki <wiki> new <space id> [<parent id>]";
  }
  return `unknown publish target ${kind} (none, html, repo-docs, wiki)`;
}
const publishedRe = /^\d{4}-\d\d-\d\d https?:\/\/\S+$/;
const TEMPLATE_TYPES = DOC_TYPES.filter(t => t !== "spec");
// Template hint lines (`TODO: ...`) outside fenced code: allowed in a draft, a problem once the document is in review.
function todoLines(body) {
  let fence = "", n = 0;
  for (const line of body.split("\n")) {
    const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (f) { if (!fence) fence = f[1]; else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = ""; continue; }
    if (!fence && /\bTODO:/.test(line)) n++;
  }
  return n;
}
// The header's fields for the board, and what is wrong with it. A document with no valid status counts as a draft.
function readHeader(id, text) {
  const { header, body, problems } = docHeader(text), h = header || {}, issues = problems.map(p => `doc ${id}: ${p}`);
  if (!header) issues.push(`doc ${id}: no header (a --- block with id, type and status)`);
  else {
    for (const k of Object.keys(h)) if (!HEADER_KEYS.has(k)) issues.push(`doc ${id}: unknown header key ${k}`);
    for (const k of ["id", "type", "status"]) if (!(k in h)) issues.push(`doc ${id}: header has no ${k}`);
    if ("id" in h && h.id !== id) issues.push(`doc ${id}: header id is ${h.id}, the docs entry says ${id}`);
    if ("type" in h && !DOC_TYPES.includes(h.type)) issues.push(`doc ${id}: unknown type ${h.type} (${DOC_TYPES.join(", ")})`);
    if ("status" in h && !DOC_STATUSES.includes(h.status)) issues.push(`doc ${id}: unknown status ${h.status} (${DOC_STATUSES.join(", ")})`);
    const bad = "publish" in h ? publishProblem(h.publish) : "";
    if (bad) issues.push(`doc ${id}: ${bad}`);
    if ("published" in h && !publishedRe.test(h.published)) issues.push(`doc ${id}: published is not "<YYYY-MM-DD> <http(s) URL>": ${h.published}`);
  }
  return {
    body, bodyLine: String(text).slice(0, String(text).length - body.length).split("\n").length - 1, issues, title: h.title || docTitle(body, id), type: DOC_TYPES.includes(h.type) ? h.type : "",
    status: DOC_STATUSES.includes(h.status) ? h.status : "draft", stage: h.stage || "", nav: h.nav || "", publish: h.publish || "", published: h.published || "",
  };
}

// The listed documents (`docs: [{id, src}]`, src relative to the board folder) that can be rendered, and the problems:
// an id that is not a file-name word or is listed twice, a source that is not a file. A bad header is not a problem
// here: the document renders as a draft and its issues go to check and stderr.
const docIdRe = /^[a-z0-9][a-z0-9._-]*$/;
function readDocs(data, dir) {
  if (data.docs === undefined) return { docs: [], problems: [] };
  if (!Array.isArray(data.docs)) return { docs: [], problems: ['"docs" is not a list of {id, src}'] };
  const docs = [], problems = [], seen = new Set();
  for (const d of data.docs) {
    const id = String((d && d.id) ?? ""), src = d && typeof d.src === "string" ? path.resolve(dir, d.src) : "";
    const problem = !docIdRe.test(id) ? `doc id "${id}" is not lowercase letters, digits, . _ -`
      : seen.has(id) ? `doc ${id} is listed twice`
      : !src ? `doc ${id} has no src`
      : !fs.statSync(src, { throwIfNoEntry: false })?.isFile() ? `doc ${id}: source not found: ${d.src}` : "";
    seen.add(id);
    if (problem) problems.push(problem);
    else { const h = readHeader(id, fs.readFileSync(src, "utf8")); docs.push({ id, text: h.body, href: `doc-${id}.html`, ...h }); }
  }
  return { docs, problems };
}

// Writes doc-<id>.html for each document that can be rendered, removes the ones no longer listed; returns the index.
// The open question cards in a rendered document (markdown.lua writes them): [{id, q}], for "Waiting on you".
const unescHtml = s => s.replace(/&(lt|gt|quot|#39|amp);/g, (_, e) => ({ lt: "<", gt: ">", quot: '"', "#39": "'", amp: "&" }[e]));
const openQuestions = html => [...html.matchAll(/<div id="([^"]+)" class="qcard" data-kind="[a-z]+" data-open="1">\s*<div class="qprompt">\s*<p>([\s\S]*?)<\/p>/g)]
  .map(([, id, q]) => ({ id, q: unescHtml(q.replace(/<[^>]*>/g, "")).trim() }));

function renderDocs(data, dir) {
  const { docs, problems } = readDocs(data, dir);
  for (const p of problems) console.error(`board: ${p}; not rendered`);
  for (const d of docs) for (const i of d.issues) console.error(`board: ${i}`);
  const outs = docs.map(d => markdown(d.text));
  const index = docs.map(({ id, title, nav, href, type, status, stage }, i) => {
    const questions = outs[i].fallback ? [] : openQuestions(outs[i].html);
    const fresh = id === IDEAS_ID ? parseIdeas(docs[i].text).items.filter(it => it.status === "new").length : 0;
    return { id, title, ...(nav && { nav }), href, type, status, ...(stage && { stage }), ...(questions.length && { questions }), ...(fresh && { fresh }) };
  });
  for (const [i, d] of docs.entries()) {
    const out = outs[i];
    if (out.fallback) console.error(`board: doc ${d.id}: ${out.reason}; the page shows the Markdown source`);
    const doc = { id: d.id, title: d.title, type: d.type, status: d.status, ...(d.stage && { stage: d.stage }), html: out.html, ...(out.fallback && { fallback: out.fallback }) };
    const shell = { title: data.title, org: data.org, project: data.project, slug: data.slug, updated: data.updated, doc, rendered: { docs: index } };
    const notice = out.fallback ? `<p><b>Renderer ${out.fallback}:</b> the Markdown source is shown as plain text.</p>` : "";
    fs.writeFileSync(path.join(dir, d.href), page(shell, `<div class="card plain"><p><a href="./">${escHtml(data.title)}</a></p>${notice}${out.html}</div>`));
  }
  for (const f of fs.readdirSync(dir)) if (/^doc-.+\.html$/.test(f) && !index.some(d => d.href === f)) fs.rmSync(path.join(dir, f));
  return index;
}

function render(dir) {
  const file = path.join(dir, "board.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const key of ["title", "missions", "decisions"]) if (!(key in data)) throw new Error(`${file} has no "${key}"`);
  const drawn = prerender(data);
  if (drawn.missing) console.error(`board: pele not installed, diagrams show their source text (npm install --prefix ${process.env.PELE_DIR || path.join(os.homedir(), ".cache", "openrig-boards")} pele@1.13.0)`);
  for (const f of drawn.failed) console.error(`board: diagram not drawn, source shown: ${f}`);
  const docs = renderDocs(data, dir);
  const embedded = { ...data, rendered: { diagrams: drawn.out, docs } };
  fs.writeFileSync(path.join(dir, "index.html"), page(embedded, summary(data, docs)));
  try { for (const f of auditBoard(slugOf(dir), dir, false)) console.error(`board: audit: ${f.board}: ${f.check}: ${f.message}`); } catch { /* the audit never blocks a render */ }
  return path.join(dir, "index.html");
}

// Every <org>/<project>/<slug> directory under the root that holds a board.json.
function boards() {
  const dirs = p => (fs.existsSync(p) ? fs.readdirSync(p, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith(".")).map(e => e.name) : []);
  const out = [];
  for (const org of dirs(root)) for (const project of dirs(path.join(root, org))) for (const slug of dirs(path.join(root, org, project)))
    if (fs.existsSync(path.join(root, org, project, slug, "board.json"))) out.push({ slug: `${org}/${project}/${slug}`, dir: path.join(root, org, project, slug) });
  return out;
}

function base() {
  if (process.env.OPENRIG_BOARDS_URL) return process.env.OPENRIG_BOARDS_URL.replace(/\/$/, "");
  for (const bin of ["tailscale", "/Applications/Tailscale.app/Contents/MacOS/Tailscale"]) {
    try {
      const self = JSON.parse(execFileSync(bin, ["status", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })).Self;
      return `https://${self.DNSName.replace(/\.$/, "")}/boards`;
    } catch { /* try the next binary */ }
  }
  return "?/boards";
}

// One writer at a time for `new` and `idea`: an exclusive lock file in the board folder, released on exit (die too).
// A live lock is waited on for up to 10 s; one older than 30 s is from a run that died, and is taken over.
function lockBoard(dir) {
  const lock = path.join(dir, ".board-write.lock"), me = `${process.pid} ${Date.now()}`, until = Date.now() + 10000, STALE = 30000;
  const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  for (;;) {
    try { fs.writeFileSync(lock, me, { flag: "wx" }); break; } catch (e) { if (e.code !== "EEXIST") throw e; }
    const st = fs.statSync(lock, { throwIfNoEntry: false });
    if (st && Date.now() - st.mtimeMs > STALE) {
      const old = `${lock}.${process.pid}.stale`;
      try { fs.renameSync(lock, old); } catch { continue; }
      const age = Date.now() - fs.statSync(old).mtimeMs;
      if (age > STALE) { fs.rmSync(old); console.error(`board: took over a lock left ${Math.round(age / 1000)} s ago by a run that did not finish`); continue; }
      try { fs.linkSync(old, lock); } catch { /* a new holder already took its place */ }
      fs.rmSync(old);
    } else if (Date.now() > until) die(`${lock} is held by another board.cjs run; try again`);
    nap(50);
  }
  const release = () => { try { if (fs.readFileSync(lock, "utf8") === me) fs.rmSync(lock); } catch { /* already gone */ } };
  process.on("exit", release);
  return release;
}

const [cmd, arg, ...rest] = process.argv.slice(2);
const opt = name => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] ?? "" : undefined; };
if (cmd === "init") {
  const dir = boardDir(arg);
  if (fs.existsSync(path.join(dir, "board.json"))) die(`${dir}/board.json exists; edit it and run render`);
  const titleAt = rest.indexOf("--title");
  const [org, project, slug] = arg.split("/");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "board.json"), JSON.stringify({
    title: titleAt >= 0 ? rest[titleAt + 1] : `${org} ${project}: ${slug}`,
    org, project, slug, owner_seat: process.env.OPENRIG_SESSION_NAME || "", updated: now(), headline: "", phase: "Started",
    needs: [], sections: [], diagrams: {}, docs: [], missions: [], log: [], decisions: [], facts: [], links: [],
  }, null, 2) + "\n");
  try { console.log(render(dir)); } catch (e) { die(e.message); }
  console.log(`${base()}/${arg}/`);
} else if (cmd === "new" || cmd === "idea") {
  const dir = boardDir(arg), file = path.join(dir, "board.json");
  // board.json and ideas.md are read under the lock, so two runs at once each see the other's write.
  const unlock = lockBoard(dir), data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (data.docs !== undefined && !Array.isArray(data.docs)) die('"docs" in board.json is not a list; fix it first');
  const docs = data.docs || [], writeAtomic = (f, text) => { fs.writeFileSync(`${f}.${process.pid}.tmp`, text); fs.renameSync(`${f}.${process.pid}.tmp`, f); };
  const saveBoard = () => writeAtomic(file, JSON.stringify({ ...data, docs }, null, 2) + "\n");
  if (cmd === "new") newDoc(); else addIdea();
  unlock();
  try { console.log(render(dir)); } catch (e) { die(e.message); }

  function newDoc() {
    const [type, id] = rest, title = oneLine(opt("--title")) || id;
    if (!TEMPLATE_TYPES.includes(type)) die(`no template for type ${type || "(none)"}: ${TEMPLATE_TYPES.join(", ")}`);
    if (!docIdRe.test(id || "")) die(`doc id "${id || ""}" is not lowercase letters, digits, . _ -`);
    if (id === IDEAS_ID) die("ideas is the board's ideas document: add an idea with board.cjs idea");
    if (docs.some(d => d && d.id === id)) die(`doc ${id} is already listed in board.json`);
    const out = path.join(dir, `${id}.md`);
    if (fs.existsSync(out)) die(`${out} exists; pick another id`);
    const text = fs.readFileSync(path.join(__dirname, "templates", `${type}.md`), "utf8")
      .replace("{{id}}", id).replace("{{title}}", () => JSON.stringify(title)).replace("{{heading}}", () => title);
    fs.writeFileSync(out, text, { flag: "wx" });
    docs.push({ id, src: `${id}.md` });
    saveBoard();
    console.log(`doc ${id}: ${out}`);
  }

  // The words come from the stored batch or chat, never from an argument, except --text for a chat message, which must
  // be the operator's own words from it. The source (batch and note, or chat) is the idea's identity: never added twice.
  function addIdea() {
    const batch = opt("--feedback"), chat = opt("--chat"), noteId = opt("--note"), text = opt("--text");
    const usage = 'board.cjs idea <board> --feedback <batch id> --note <note id> | --chat <chat id> [--text "<the operator\'s words>"]';
    if ((batch === undefined) === (chat === undefined)) die(`usage: ${usage}`);
    if (batch !== undefined && text !== undefined) die("--text is for --chat only: an idea from a note keeps the note's words");
    if (batch !== undefined && !noteId) die("--feedback needs --note <note id>");
    const id = batch ?? chat;
    if (!idRe.test(id)) die(`not a feedback id: ${id}`);
    const item = ["inbox", "processing"].map(s => readJson(path.join(dir, "feedback", s, `${id}.json`))).find(Boolean);
    if (!item) die(`feedback ${id} is not in feedback/inbox or feedback/processing`);
    let words, from;
    if (batch !== undefined) {
      if (item.kind === "chat") die(`${id} is a chat message: use --chat ${id}`);
      const n = (Array.isArray(item.notes) ? item.notes : []).find(x => x && x.id === noteId);
      if (!n) die(`feedback ${id} has no note ${noteId}`);
      if (!idRe.test(noteId)) die(`note id ${noteId} cannot be written in a From line`);
      words = oneLine(n.text);
      from = `note ${noteId} in feedback ${id}, on ${oneLine(n.anchor) || "the board"}`;
    } else {
      if (item.kind !== "chat") die(`${id} is a notes batch: use --feedback ${id} --note <note id>`);
      const said = oneLine(item.text);
      words = text === undefined ? said : oneLine(text);
      if (!said.includes(words)) die(`--text is not in chat ${id}: give the operator's words as he wrote them`);
      from = `chat ${id}`;
    }
    if (!words) die("the idea has no words");
    const entry = docs.find(d => d && d.id === IDEAS_ID);
    const src = entry && typeof entry.src === "string" ? path.resolve(dir, entry.src) : path.join(dir, "ideas.md");
    const before = fs.existsSync(src) ? fs.readFileSync(src, "utf8") : ideasHead;
    const { body } = docHeader(before), { items } = parseIdeas(body), source = sourceOf(from);
    const dup = items.find(it => it.source === source);
    if (dup) { console.log(`already in ${path.basename(src)}: ${dup.words}`); return; }
    const date = new Date().toISOString().slice(0, 10);
    writeAtomic(src, `${before.replace(/\n*$/, items.length ? "\n" : "\n\n")}${ideaItem({ words, date, from })}`);
    if (!entry) { docs.push({ id: IDEAS_ID, src: path.relative(dir, src) }); saveBoard(); }
    console.log(`idea added to ${path.basename(src)}: ${words}`);
  }
} else if (cmd === "export") {
  // Refusal lines go to stderr only: they may name a term, and never belong in a board file or the feedback folder.
  const dir = boardDir(arg), [id] = rest, data = JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8"));
  const stop = why => { console.error(`export cannot run: ${why}; nothing written`); process.exit(2); };
  const md = rest.includes("--md");
  if (!id || id.startsWith("--") || rest.includes("--html") === md) die("usage: board.cjs export <board> <doc id> --html | --md [--out <file>] [--root <projects root>]");
  if (!idRe.test(id)) stop(`not a document id: ${id}`);
  const d = readDocs(data, dir).docs.find(x => x.id === id), listed = (data.docs || []).find(x => x && x.id === id);
  if (!d) stop(`no document ${id} on this board`);
  if (!["agreed", "published"].includes(d.status)) stop(`doc ${id} is ${d.status}; only an agreed or published document exports`);
  const out = markdown(d.text, { exporting: true });
  if (out.fallback) stop(`doc ${id}: ${out.reason}`);
  const q = openQuestions(out.html).length, c = docNoteCounts(dir)[id] || {};
  const open = [q && counted(q, "open question"), c.open && counted(c.open, "open note"), c.detached && counted(c.detached, "detached note")].filter(Boolean);
  if (open.length) stop(`doc ${id} still has ${open.join(", ")} (audit doc_agreed)`);
  // A relative --out stays inside the board; only an absolute one may point elsewhere.
  const want = opt("--out"), file = path.resolve(dir, want || `export-${id}.${md ? "md" : "html"}`);
  if (want === "") stop("--out needs a file");
  const rel = path.relative(dir, file);
  if (!path.isAbsolute(want || "") && (rel === ".." || rel.startsWith(`..${path.sep}`))) stop(`--out ${want} leaves the board folder; give an absolute path to write elsewhere`);
  let written;
  if (md) {
    if (!d.type) {
      const lines = fs.readFileSync(path.resolve(dir, listed.src), "utf8").split(/\r?\n/), at = lines.findIndex(l => /^type:/.test(l));
      stop(at < 0 ? `${listed.src}: the header has no type line (${DOC_TYPES.join(", ")})` : `${listed.src}:${at + 1}: ${lines[at].trim()} is not one of ${DOC_TYPES.join(", ")}`);
    }
    const m = markdownExport(d.text);
    if (m.fallback) stop(`doc ${id}: ${m.reason}`);
    written = mdFile({ title: d.title, type: d.type, status: d.status, md: m.md });
  } else written = exportPage({ title: d.title, type: d.type, status: d.status, updated: data.updated, html: out.html });
  const g = guard({ source: fs.readFileSync(path.resolve(dir, listed.src), "utf8"), file: written, format: md ? "md" : "html", src: listed.src, out: path.basename(file), org: data.org, root: opt("--root") || process.env.PROJECTS_ROOT });
  if (g.cannot) stop(g.cannot);
  if (g.problems.length) {
    for (const line of g.problems) console.error(`export refused: ${line}`);
    console.error(`export refused: ${g.problems.length} problem(s); nothing written`);
    process.exit(1);
  }
  // wx: an existing file or symlink at the temp path is never followed or replaced, and only our own temp is removed.
  const tmp = `${file}.tmp`;
  let fd;
  try { fd = fs.openSync(tmp, "wx"); } catch (e) { stop(e.code === "EEXIST" ? `${tmp} already exists (another export, or one that did not finish); check it and remove it` : `cannot write ${tmp}: ${e.message}`); }
  try { try { fs.writeFileSync(fd, written); } finally { fs.closeSync(fd); } fs.renameSync(tmp, file); } catch (e) { fs.rmSync(tmp, { force: true }); stop(`cannot write ${file}: ${e.message}`); }
  console.log(`exported doc ${id}: ${file}`);
} else if (cmd === "published") {
  // The seat records it once a target has taken the document: the PR merged, or the wiki page is live.
  const dir = boardDir(arg), [id] = rest;
  const where = opt("--where") || "", date = opt("--date") || new Date().toISOString().slice(0, 10);
  if (!id || id.startsWith("--") || !where) die("usage: board.cjs published <board> <doc id> --where <url> [--date YYYY-MM-DD]");
  if (!publishedRe.test(`${date} ${where}`) || !realDate(date)) die(`--where must be one http(s) URL and --date YYYY-MM-DD: ${date} ${where}`);
  lockBoard(dir);
  const data = JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8"));
  const listed = (data.docs || []).find(x => x && x.id === id), d = readDocs(data, dir).docs.find(x => x.id === id);
  if (!listed || !d) die(`no document ${id} on this board`);
  if (!["agreed", "published"].includes(d.status)) die(`doc ${id} is ${d.status}; only an agreed document is published`);
  const src = path.resolve(dir, listed.src), text = fs.readFileSync(src, "utf8");
  const m = /^(\uFEFF?---[ \t]*\r?\n)([\s\S]*?)(\r?\n---[ \t]*(?:\r?\n|$))/.exec(text);
  const lines = m[2].split(/\r?\n/).filter(l => !/^published:/.test(l)).map(l => (/^status:/.test(l) ? "status: published" : l));
  const at = lines.findIndex(l => /^status:/.test(l));
  lines.splice(at + 1, 0, `published: ${date} ${where}`);
  const tmp = `${src}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${m[1]}${lines.join("\n")}${m[3]}${text.slice(m[0].length)}`);
  fs.renameSync(tmp, src);
  try { render(dir); } catch (e) { die(`doc ${id} is published, but the board did not render: ${e.message}`); }
  console.log(`doc ${id} published ${date}: ${where}`);
} else if (cmd === "render" && arg === "--all") {
  let failed = 0;
  const all = boards();
  for (const { slug, dir } of all) {
    try { console.log(render(dir)); } catch (e) { failed++; console.error(`board: ${slug}: ${e.message}`); }
  }
  console.log(`render: ${all.length - failed} of ${all.length} board(s) rendered`);
  process.exit(failed ? 1 : 0);
} else if (cmd === "render") {
  try { console.log(render(boardDir(arg))); } catch (e) { die(e.message); }
} else if (cmd === "login") {
  boardDir(arg);
  const tokenFile = path.join(root, ".board-token");
  if (!fs.existsSync(tokenFile)) die("no token yet: start the board server first (serve.sh)");
  console.log(`${base()}/${arg}/?k=${fs.readFileSync(tokenFile, "utf8").trim()}`);
} else if (cmd === "url") {
  boardDir(arg);
  console.log(`${base()}/${arg}/`);
} else if (cmd === "check") {
  const dir = boardDir(arg);
  const data = JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8"));
  const roles = new Set(["ours", "provider", "person", "store", "legacy", "risk", "done"]);
  const peleDir = process.env.PELE_DIR || path.join(os.homedir(), ".cache", "openrig-boards");
  const pele = loadPele();
  let problems = 0;
  // Where each diagram is drawn: once only, since a second drawing would repeat its SVG ids.
  const placed = new Map(), place = (id, where) => placed.set(id, [...(placed.get(id) || []), where]);
  for (const s of data.sections || []) for (const m of (s.html || "").matchAll(/data-diagram="([^"]+)"/g)) place(m[1], `section ${s.id}`);
  for (const m of data.missions || []) for (const sl of m.slices || []) {
    if (!sl.diagram) continue;
    place(sl.diagram, `slice ${sl.id}`);
    if (!(sl.diagram in (data.diagrams || {}))) { console.log(`slice ${sl.id} names unknown diagram ${sl.diagram}`); problems++; }
  }
  for (const [id, where] of placed) if (where.length > 1) { console.log(`diagram ${id} placed twice: ${where[0]} and ${where[1]}`); problems++; }
  for (const [id, raw] of Object.entries(data.diagrams || {})) {
    const issues = [], src = boardSource(String(raw)), marks = isStatechart(src) ? STATE_MARKS : [];
    if (!placed.has(id)) issues.push("not placed in any section (<div data-diagram=\"" + id + "\"></div>) or slice (\"diagram\": \"" + id + "\")");
    if (/^\s*(classDef|style|linkStyle)\b|\bfill:|rgb\(/m.test(src)) issues.push("sets colors; use a role class (:::ours, class <subgraph> provider) or a participant type instead");
    if (/^\s*click\b/m.test(src)) issues.push("click adds a link or handler to a node; put links in a section or in links instead");
    for (const m of src.matchAll(/:::(\w+)|^\s*class\s+[\w,]+\s+(\w+)/gm)) if (!roles.has(m[1] || m[2]) && !marks.includes(m[1] || m[2])) issues.push(`unknown role ${m[1] || m[2]}`);
    if (/^sequenceDiagram/.test(src.trim()) && /^\s*(Note|[\w]+\s*-[->x)]+)[^\n]*;/m.test(src)) issues.push("';' inside a sequence note or message ends the statement");
    if (pele) { try { pele.render(src); } catch (e) { issues.push(`pele: ${String(e.message).split("\n")[0]}`); } }
    for (const i of issues) console.log(`${id}: ${i}`);
    problems += issues.length;
  }
  if (!pele) console.log(`check: pele not installed, parse skipped (npm install --prefix ${peleDir} pele@1.13.0)`);
  const { docs, problems: docIssues } = readDocs(data, dir);
  const listed = new Set(docs.map(d => d.id));
  for (const d of docs) {
    docIssues.push(...d.issues);
    const todo = d.status === "draft" ? 0 : todoLines(d.text);
    if (todo) docIssues.push(`doc ${d.id}: ${todo} TODO line${todo === 1 ? "" : "s"} left from the template`);
    if (d.id === IDEAS_ID) docIssues.push(...parseIdeas(d.text, listed, d.bodyLine).problems);
  }
  for (const d of docs) {
    const out = markdown(d.text);
    if (out.fallback) docIssues.push(`doc ${d.id}: ${out.reason}, so its page would show the Markdown source`);
    if (out.fallback === "missing") break;
  }
  // Reading material goes in `docs` from its Markdown, so it gets the board's shell and book rail. Any other HTML in the
  // board folder (a hand-run pandoc page, say) is a page on its own, outside the board.
  const made = new Set(["index.html", ...docs.map(d => d.href)]), stray = [];
  const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) { if (e.name !== "feedback" && !e.name.startsWith(".")) walk(path.join(d, e.name), r); }
    else if (/\.html?$/i.test(e.name) && !made.has(r) && !/^export-[^/]+\.html$/.test(r)) stray.push(r);
  } };
  walk(dir, "");
  if (stray.length) docIssues.push(`${stray.length} HTML file${stray.length === 1 ? "" : "s"} in the board folder that render did not write (${stray.slice(0, 5).join(", ")}${stray.length > 5 ? ", ..." : ""}): list each document's Markdown in "docs" instead, so it reads in the board's book`);
  for (const p of docIssues) console.log(p);
  problems += docIssues.length;
  console.log(problems ? `check: ${problems} problem(s)` : "check: ok");
  process.exit(problems ? 1 : 0);
} else if (cmd === "audit") {
  const dir = arg === "--all" ? null : boardDir(arg);
  audit(dir ? [{ slug: slugRe.test(arg) ? arg : slugOf(dir), dir }] : boards(), rest.includes("--json"));
} else if (cmd === "list") {
  for (const { slug, dir } of boards()) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, "board.json"), "utf8"));
    console.log(`${slug}\t${data.updated || "?"}\t${data.headline || data.title}`);
  }
} else {
  die("usage: board.cjs init|render|url|login|check|audit <org>/<project>/<slug> [--title \"...\"] | new <board> <type> <id> [--title \"...\"] | idea <board> --feedback <id> --note <id> | --chat <id> [--text \"...\"] | export <board> <id> --html [--out <file>] [--root <dir>] | render --all | audit --all [--json] | list");
}
