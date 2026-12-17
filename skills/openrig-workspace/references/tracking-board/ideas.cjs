// The board's ideas document (doc id `ideas`): one list item per idea, the operator's words, then Date, From and Status.
//   - Retry budget per partner, not a global one.
//     - Date: 2026-12-17
//     - From: note n3 in feedback 20261217T095000-ab12, on doc design-notes
//     - Status: new
// From is `note <note id> in feedback <batch id>, on <anchor>` or `chat <chat id>`; it is the idea's identity, so the
// same source is never added twice. Status is `new`, `taken up: [<title>](doc-<id>.html)` or `dropped: <reason>`.
"use strict";

const IDEAS_ID = "ideas";
const ideasHead = `---\nid: ${IDEAS_ID}\ntitle: Ideas\ntype: idea\nstatus: draft\n---\n\n# Ideas\n\nIdeas from notes and the board chat, oldest first. The seat adds each one with \`board.cjs idea\`.\n\n`;

// One line, as the operator wrote it: control characters (newlines and tabs included) become one space.
const oneLine = s => String(s ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").replace(/ {2,}/g, " ").trim();
const sameWords = s => oneLine(s).toLowerCase().replace(/\s+/g, " ");

const idRe = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const fromRe = /^(?:note (\S+) in feedback (\S+), on .+|chat (\S+))$/;
const sourceOf = from => { const m = fromRe.exec(from); return !m ? "" : m[3] ? `chat ${m[3]}` : `feedback ${m[2]} note ${m[1]}`; };
const realDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), d = m && new Date(`${s}T00:00:00Z`); return !!d && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; };

// Each idea as {line, words, date, from, status, source}, and the problems with the file's shape, given the listed ids.
// `offset` is the number of header lines above the body, so line numbers are the file's.
function parseIdeas(body, listed = new Set(), offset = 0) {
  const lines = String(body).split(/\r?\n/), items = [], problems = [], fields = ["Date", "From", "Status"];
  let started = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], at = offset + i + 1;
    if (!line.trim()) continue;
    const top = /^- (.+)$/.exec(line);
    if (!top) { if (started) problems.push(`ideas line ${at}: not part of an idea (- <words>, then Date, From and Status)`); continue; }
    started = true;
    const item = { line: at, words: top[1].trim() };
    for (const f of fields) {
      const m = new RegExp(`^  - ${f}: (.*)$`).exec(lines[i + 1] || "");
      if (!m) { problems.push(`ideas line ${at}: the idea has no ${f} line next`); break; }
      item[f.toLowerCase()] = m[1].trim(); i++;
    }
    if (!("status" in item)) continue;
    if (!realDate(item.date)) problems.push(`ideas line ${at}: Date ${item.date} is not a date (YYYY-MM-DD)`);
    item.source = sourceOf(item.from);
    if (!item.source) problems.push(`ideas line ${at}: From is not "note <id> in feedback <id>, on <where>" or "chat <id>"`);
    const taken = /^taken up: \[[^\]]+\]\(doc-([^)]+)\.html\)$/.exec(item.status), dropped = /^dropped: *(.*)$/.exec(item.status);
    if (taken) { if (!listed.has(taken[1])) problems.push(`ideas line ${at}: taken up links to doc ${taken[1]}, which the board does not list`); }
    else if (dropped) { if (!dropped[1].trim()) problems.push(`ideas line ${at}: dropped needs a reason (dropped: <why>)`); }
    else if (item.status !== "new") problems.push(`ideas line ${at}: Status is not "new", "taken up: [<title>](doc-<id>.html)" or "dropped: <why>"`);
    items.push(item);
  }
  const bySource = new Map(), byWords = new Map();
  for (const it of items) {
    if (it.source && bySource.has(it.source)) problems.push(`ideas line ${it.line}: the same source as line ${bySource.get(it.source)} (${it.source})`);
    else if (it.source) bySource.set(it.source, it.line);
    const w = sameWords(it.words);
    if (byWords.has(w)) problems.push(`ideas line ${it.line}: the same words as line ${byWords.get(w)}; drop one with a reason`);
    else byWords.set(w, it.line);
  }
  return { items, problems };
}

const ideaItem = ({ words, date, from }) => `- ${words}\n  - Date: ${date}\n  - From: ${from}\n  - Status: new\n`;

module.exports = { IDEAS_ID, ideasHead, oneLine, idRe, parseIdeas, ideaItem, sourceOf, realDate };
