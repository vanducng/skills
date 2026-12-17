#!/usr/bin/env node
// Notes on document blocks, in headless Chrome against a real server.cjs on a scratch root (the fixture board and its
// document, rendered with pandoc).
//
//   node tests/doc-notes.check.cjs [--out <dir>] [--shots]
//
// Desktop (1440x900), Annotate on: a click on the second row of the wide table opens the note box named for that row;
// the note (kind question) marks the row, survives a reload, and Send puts it in feedback/inbox with the row's key and
// label; the Chat kind moves the text to the chat with the block's label attached.
// One board, one batch: notes kept by the old per-page key, a note on the index and a note on the document page are
// all listed in Changes and go out in one feedback file; a note on another document is not re-anchored here.
// No loss: a failed write keeps the old per-page key for the next load; a note saved in another tab during Send stays.
// Phone (390x844): a long press on a paragraph and on a row of the stacked table opens the note box named for that block.
// After an edit (1440, then 390): five notes are written, the document is edited by a script (an edit outside a quote,
// an edit under a whole-block note, a deletion, a move, one block untouched), rendered again and reloaded. The notes come
// out kept, edited, detached, moved and kept; the Changes sheet says so; the batch carries key, state and quote; and
// `audit` counts the detached note. The inbox notes are printed.
// Copy above: a copy of a noted paragraph inserted above it takes the old key; the detached note marks nothing.
// Exit 0 when everything holds, 1 with the failures. --shots writes PNGs to --out.
// Chrome: $CHROME, else the macOS app path, else `google-chrome` on PATH. Needs Node 22 (global WebSocket) and pandoc.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, spawnSync, execFileSync } = require("node:child_process");

const args = process.argv.slice(2);
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : os.tmpdir();
const shots = args.includes("--shots");
const dir = path.join(__dirname, "..");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(p => fs.existsSync(p)) || "google-chrome";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ROW_KEY = /^doc:design-notes\/d-options\/row#[0-9a-f]{8}$/;

async function cdp(port) {
  let ws;
  for (let i = 0; i < 50 && !ws; i++) {
    try { ws = (await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json()).webSocketDebuggerUrl; } catch { await sleep(100); }
  }
  if (!ws) throw new Error("Chrome did not open its debugging port");
  const sock = new WebSocket(ws); await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = no; });
  let id = 0; const wait = new Map();
  sock.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); sock.send(JSON.stringify({ id, method, params })); });
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`page: ${(r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text}`);
    return r.result.value;
  };
  return { send, ev, close: () => sock.close() };
}

// Scrolls the element to the middle of the screen and returns a point inside it with its key and label.
const at = sel => `(() => { const el = ${sel}; el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect();
  return { x: r.left + Math.min(r.width / 2, 120), y: r.top + Math.min(r.height / 2, 16), key: el.dataset.akey, label: el.dataset.label }; })()`;
const ROW = `document.querySelectorAll("#doc tbody tr")[1]`, PARA = `document.querySelector("#doc > h2 + p")`;
const boxNames = async (c, label) => (await c.ev(`document.getElementById("composer").classList.contains("on") && document.getElementById("cmp-anchor").textContent`)) === label;

async function shot(c, file) { if (shots) fs.writeFileSync(file, Buffer.from((await c.send("Page.captureScreenshot", { format: "png" })).data, "base64")); }

async function desktop(c, base, inbox) {
  const bad = [], { send, ev } = c;
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?annotate=1&theme=light` }); await sleep(1200);
  if (!/Connected/.test(await ev(`document.getElementById("fbstatus").textContent`))) return ["desktop: the page is not signed in"];
  const row = await ev(at(ROW));
  if (!ROW_KEY.test(row.key || "")) bad.push(`desktop: the second table row has key ${row.key}`);
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: row.x, y: row.y, button: "left", clickCount: 1 });
  await sleep(300);
  if (!(await boxNames(c, row.label))) return bad.concat(`desktop: a click on the row did not open the note box named "${row.label}"`);
  await ev(`document.querySelector('#cmp-kind [data-k="question"]').click(); true`);
  await send("Input.insertText", { text: "Is the 10% share measured per partner or overall?" });
  await shot(c, path.join(out, "doc-notes-1440-box.png"));
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  const noted = () => ev(`${ROW}.classList.contains("noted")`);
  if (!(await noted())) bad.push("desktop: the noted row is not marked");
  await send("Page.reload"); await sleep(1200);
  if (!(await noted())) bad.push("desktop: the row's note did not survive a reload");
  await shot(c, path.join(out, "doc-notes-1440-noted.png"));
  await ev(`document.getElementById("send").click(); true`);
  let item;
  for (let i = 0; i < 50 && !item; i++) { await sleep(100); const f = fs.readdirSync(inbox).filter(n => n.endsWith(".json")); if (f.length) item = JSON.parse(fs.readFileSync(path.join(inbox, f[0]), "utf8")); }
  const n = item && item.notes && item.notes[0];
  if (!n) bad.push("desktop: no feedback file arrived in the inbox");
  else {
    if (n.key !== row.key) bad.push(`desktop: the inbox note has key ${n.key}, want ${row.key}`);
    if (n.anchor !== row.label) bad.push(`desktop: the inbox note has anchor "${n.anchor}", want "${row.label}"`);
    if (n.kind !== "question") bad.push(`desktop: the inbox note has kind ${n.kind}`);
    console.log(`inbox: ${JSON.stringify({ kind: n.kind, key: n.key, anchor: n.anchor })}`);
  }
  // The Chat kind: the text goes to the chat with the block attached.
  const para = await ev(at(PARA));
  await ev(`${PARA}.click(); true`); await sleep(200);
  await ev(`document.querySelector('#cmp-kind [data-k="chat"]').click(); true`);
  await send("Input.insertText", { text: "Who owns this paragraph?" });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  const ctx = await ev(`document.getElementById("chat").classList.contains("on") && document.getElementById("chatctx-t").textContent`);
  if (ctx !== `On ${para.label}`) bad.push(`desktop: the chat context is "${ctx}", want "On ${para.label}"`);
  await ev(`document.getElementById("chatclose").click(); localStorage.clear(); true`);
  console.log(`desktop 1440: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function oneBatch(c, base, inbox) {
  const bad = [], { send, ev } = c, dirPath = new URL(`${base}/`).pathname;
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const before = new Set(fs.readdirSync(inbox));
  await send("Page.navigate", { url: `${base}/?annotate=1&theme=light` }); await sleep(1200);
  const legacy = { id: "nlegacy", kind: "change", anchor: "Context", akey: "doc:design-notes/d-context/p1#00000000", quote: "", text: "Kept from the old per-page key." };
  // A note on another document of the board: this page leaves it as it is.
  const other = { id: "nother", kind: "comment", anchor: "Plan", akey: "doc:other-plan/d-plan/p#0badc0de", quote: "", text: "A note on another document.", at: { exact: "", whole: true, twins: 1 }, state: "kept" };
  await ev(`localStorage.setItem(${JSON.stringify(`board-notes:${dirPath}doc-design-notes.html`)}, ${JSON.stringify(JSON.stringify([legacy, other]))}); true`);
  await send("Page.reload"); await sleep(1200);
  const row = await ev(at(`document.querySelector(".srow")`));
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: row.x, y: row.y, button: "left", clickCount: 1 });
  await sleep(300);
  if (!(await boxNames(c, row.label))) return bad.concat(`one batch: a click on a slice row did not open the note box named "${row.label}"`);
  await send("Input.insertText", { text: "A note on the index." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?annotate=1&theme=light` }); await sleep(1200);
  await ev(`${PARA}.click(); true`); await sleep(200);
  await send("Input.insertText", { text: "A note on the document." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  const listed = await ev(`[...document.querySelectorAll("#notelist .nrow .anchor")].map(a => ({ text: a.textContent, link: a.querySelector("a") && a.querySelector("a").getAttribute("href") }))`);
  if (listed.length !== 4) bad.push(`one batch: Changes on the document lists ${listed.length} notes, want 4`);
  const kept = await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(`board-notes:${dirPath}`)}) || "[]").find(n => n.id === "nother")`);
  if (JSON.stringify(kept) !== JSON.stringify({ page: "doc-design-notes.html", ...other })) bad.push(`one batch: the note on another document was changed: ${JSON.stringify(kept)}`);
  const idx = listed.find(l => l.text.endsWith(row.label));
  if (!idx || idx.link !== "./") bad.push(`one batch: the index note's row does not link to the index (${JSON.stringify(idx)})`);
  if (await ev(`localStorage.getItem(${JSON.stringify(`board-notes:${dirPath}doc-design-notes.html`)}) !== null`)) bad.push("one batch: the old per-page key is still there");
  await ev(`document.getElementById("send").click(); true`);
  let files = [];
  for (let i = 0; i < 50 && !files.length; i++) { await sleep(100); files = fs.readdirSync(inbox).filter(n => n.endsWith(".json") && !before.has(n)); }
  await sleep(300); files = fs.readdirSync(inbox).filter(n => n.endsWith(".json") && !before.has(n));
  if (files.length !== 1) bad.push(`one batch: Send wrote ${files.length} feedback files, want 1`);
  else {
    const got = JSON.parse(fs.readFileSync(path.join(inbox, files[0]), "utf8")).notes.map(n => n.text).sort();
    const want = ["A note on the document.", "A note on the index.", legacy.text, other.text].sort();
    if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`one batch: the batch holds ${JSON.stringify(got)}`);
  }
  for (const f of files) fs.rmSync(path.join(inbox, f)); // so the later audit counts only its own batch
  await ev(`localStorage.clear(); true`);
  console.log(`one batch: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

// The edit script on the fixture document: [what, from, to]. Each target must be found once.
const WHY = "A shared budget keeps the partner's view of us bounded whatever the number of jobs, and pausing the queue turns a silent storm into one page.\n\n";
const EDITS = [
  ["an edit outside the quoted words", "The sync worker retries every failed call", "Today the sync worker retries every failed call"],
  ["an edit under a whole-block note", "- Retries are cheap for us and expensive for the partner.", "- Retries cost us little and cost the partner a great deal."],
  ["a deletion", "- Nobody is paged until the queue is already full.\n", ""],
  ["a move (out)", WHY, ""],
  ["a move (into Rollout)", "3. Remove the old unbounded retry path.\n", `3. Remove the old unbounded retry path.\n\n${WHY.trim()}\n`],
];
// The notes written before the edit: [name, block selector, selected words or "", expected state, expected label after].
const T = "Retry budget: design notes › ";
const NOTES = [
  ["quote", `document.querySelector("#doc > h2 + p")`, "no upper bound", "kept", `${T}Context › paragraph 1`],
  ["whole", `document.querySelector("#doc > h2 + p + ul > li")`, "", "edited", `${T}Context › list item 1`],
  ["gone", `document.querySelectorAll("#doc > h2 + p + ul > li")[2]`, "", "detached", `${T}Context › list item 3`],
  ["moved", `document.querySelector("#doc > h3 + p")`, "", "moved", `${T}Rollout › paragraph 1`],
  ["row", `document.querySelectorAll("#doc tbody tr")[1]`, "", "kept", `${T}Options › table row 2`],
];

async function afterEdit(c, base, board, env) {
  const bad = [], { send, ev } = c, inbox = path.join(board, "feedback", "inbox");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?annotate=1&theme=light` }); await sleep(1200);
  await ev(`localStorage.clear(); true`); await send("Page.reload"); await sleep(1200);
  for (const [name, sel, words] of NOTES) {
    if (words) { // a real selection inside the block, then the mouseup that quotes it
      await ev(`(() => { const el = ${sel}; el.scrollIntoView({ block: "center", behavior: "instant" });
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.data.includes(${JSON.stringify(words)}));
        const r = document.createRange(), o = n.data.indexOf(${JSON.stringify(words)}); r.setStart(n, o); r.setEnd(n, o + ${words.length});
        getSelection().removeAllRanges(); getSelection().addRange(r); document.dispatchEvent(new MouseEvent("mouseup")); return true; })()`);
      await sleep(200);
    } else {
      const p = await ev(at(sel));
      for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
      await sleep(250);
    }
    if (!(await ev(`document.getElementById("composer").classList.contains("on")`))) { bad.push(`after edit: no note box for the ${name} note`); continue; }
    await send("Input.insertText", { text: `Note on the ${name} block.` });
    await ev(`document.getElementById("cmpsave").click(); true`); await sleep(200);
  }
  const quote = await ev(`JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k))))[0].quote`);
  if (quote !== "no upper bound") bad.push(`after edit: the selection note quotes "${quote}"`);
  // The seat edits the document; the board is rendered again; the page is reloaded.
  const md = path.join(board, "design-notes.md");
  let src = fs.readFileSync(md, "utf8");
  for (const [what, from, to] of EDITS) { if (src.split(from).length !== 2) throw new Error(`edit script: ${what}: target not found once`); src = src.replace(from, to); }
  fs.writeFileSync(md, src);
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env, stdio: "ignore" });
  await send("Page.reload"); await sleep(1200);
  const got = await ev(`JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k)))).map(n => ({ state: n.state, anchor: n.anchor, akey: n.akey, marks: !!document.querySelector(\`[data-akey="\${CSS.escape(n.akey)}"].noted\`) }))`);
  NOTES.forEach(([name, , , state, label], i) => {
    const g = got[i] || {};
    if (g.state !== state) bad.push(`after edit: the ${name} note is ${g.state}, want ${state}`);
    if (g.anchor !== label) bad.push(`after edit: the ${name} note is on "${g.anchor}", want "${label}"`);
    if (g.marks !== (state !== "detached")) bad.push(`after edit: the ${name} note ${g.marks ? "marks" : "does not mark"} a block`);
  });
  await ev(`document.getElementById("sheet").classList.contains("on") || document.getElementById("annot").click(); true`); await sleep(300);
  const sheet = await ev(`({ sub: (document.querySelector("#notelist .nsub") || {}).textContent, badges: [...document.querySelectorAll("#notelist .nstate")].map(b => b.textContent),
    quotes: [...document.querySelectorAll("#notelist blockquote")].map(b => b.textContent) })`);
  if (sheet.sub !== "Detached (1)") bad.push(`after edit: the sheet's detached heading is "${sheet.sub}"`);
  if (sheet.badges.join(",") !== "edited,moved,detached") bad.push(`after edit: the sheet's state badges are ${sheet.badges.join(",")}`);
  for (const q of ["no upper bound", "Retries are cheap for us and expensive for the partner.", "Nobody is paged until the queue is already full."]) {
    if (!sheet.quotes.includes(q)) bad.push(`after edit: the sheet does not show the quote "${q}"`);
  }
  await shot(c, path.join(out, "doc-notes-1440-after-edit.png"));
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.reload"); await sleep(1000); await ev(`document.getElementById("sheet").classList.contains("on") || document.getElementById("annot").click(); true`); await sleep(300);
  await shot(c, path.join(out, "doc-notes-390-after-edit.png"));
  await ev(`document.querySelector("#notelist .nsub").scrollIntoView({ block: "start", behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "doc-notes-390-detached.png"));
  const before = fs.readdirSync(inbox).length;
  await ev(`document.getElementById("send").click(); true`);
  let item;
  for (let i = 0; i < 50 && !item; i++) { await sleep(100); const f = fs.readdirSync(inbox).filter(n => n.endsWith(".json")).sort(); if (f.length > before) item = JSON.parse(fs.readFileSync(path.join(inbox, f.at(-1)), "utf8")); }
  if (!item) bad.push("after edit: no feedback file arrived");
  else {
    const sent = item.notes.map(n => ({ state: n.state, key: n.key, anchor: n.anchor, quote: n.quote }));
    console.log(`inbox after the edit:\n${sent.map(n => `  ${JSON.stringify(n)}`).join("\n")}`);
    NOTES.forEach(([name, , , state], i) => { if (!sent[i] || sent[i].state !== state || !sent[i].key) bad.push(`after edit: the ${name} note was sent as ${JSON.stringify(sent[i])}`); });
    if (sent[1] && sent[1].quote !== "Retries are cheap for us and expensive for the partner.") bad.push("after edit: the edited note was sent without the text it was written on");
  }
  // No rig on PATH: the rig checks are skipped with a note, and the exit code is not what is checked here.
  const audit = spawnSync(process.execPath, [path.join(dir, "board.cjs"), "audit", "demo/audit/sample"], { env: { ...env, PATH: path.dirname(process.execPath) }, encoding: "utf8" }).stdout;
  const line = audit.split("\n").find(l => /detached/.test(l));
  console.log(`audit: ${line}`);
  if (!/doc design-notes: 1 note detached in unfinished feedback \(the state when sent\)/.test(line || "")) bad.push("after edit: audit does not count the detached note");
  console.log(`after edit: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

// No note is lost: an old per-page key stays while writing the board's key fails (a quota error), and is folded in on
// the next load; a note saved in another tab while Send is under way stays in the list, unsent.
async function noLoss(c, base, inbox) {
  const bad = [], { send, ev } = c, dirPath = new URL(`${base}/`).pathname, boardKey = `board-notes:${dirPath}`, oldKey = `${boardKey}doc-design-notes.html`;
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const { identifier } = await send("Page.addScriptToEvaluateOnNewDocument", { source: `if (localStorage.getItem("test-failset")) { const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === ${JSON.stringify(boardKey)}) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); }; }` });
  await send("Page.navigate", { url: `${base}/?theme=light` }); await sleep(1000);
  const old = { id: "nold", kind: "change", anchor: "Context", akey: "", quote: "", text: "Kept through a failed write." };
  await ev(`localStorage.clear(); localStorage.setItem(${JSON.stringify(oldKey)}, ${JSON.stringify(JSON.stringify([old]))}); localStorage.setItem("test-failset", "1"); true`);
  await send("Page.reload"); await sleep(1000);
  if (await ev(`localStorage.getItem(${JSON.stringify(oldKey)}) === null`)) bad.push("no loss: the old key was deleted although the write failed");
  await ev(`localStorage.removeItem("test-failset"); true`);
  await send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  await send("Page.reload"); await sleep(1000);
  if (await ev(`localStorage.getItem(${JSON.stringify(oldKey)}) !== null`)) bad.push("no loss: the old key was not folded on the next load");
  if (!(await ev(`(JSON.parse(localStorage.getItem(${JSON.stringify(boardKey)}) || "[]")).some(n => n.id === "nold")`))) bad.push("no loss: the folded note is not in the board's list");
  // Send, while another tab saves a note before the server answers.
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?theme=light` }); await sleep(1200);
  const before = new Set(fs.readdirSync(inbox));
  await ev(`(() => { const f = window.fetch; window.fetch = async (u, o) => { const r = await f(u, o);
    if (String(u) === "feedback") { const l = JSON.parse(localStorage.getItem(${JSON.stringify(boardKey)}) || "[]");
      l.push({ id: "nlate", kind: "comment", anchor: "Late", akey: "", quote: "", text: "Saved in another tab during Send." }); localStorage.setItem(${JSON.stringify(boardKey)}, JSON.stringify(l)); }
    return r; }; document.getElementById("send").click(); return true; })()`);
  let files = [];
  for (let i = 0; i < 50 && !files.length; i++) { await sleep(100); files = fs.readdirSync(inbox).filter(n => n.endsWith(".json") && !before.has(n)); }
  await sleep(400);
  const sentTexts = files.length ? JSON.parse(fs.readFileSync(path.join(inbox, files[0]), "utf8")).notes.map(n => n.text) : [];
  if (JSON.stringify(sentTexts) !== JSON.stringify([old.text])) bad.push(`no loss: the batch holds ${JSON.stringify(sentTexts)}`);
  const left = await ev(`(JSON.parse(localStorage.getItem(${JSON.stringify(boardKey)}) || "[]")).map(n => n.id)`);
  if (JSON.stringify(left) !== '["nlate"]') bad.push(`no loss: after Send the list holds ${JSON.stringify(left)}, want the late note only`);
  for (const f of files) fs.rmSync(path.join(inbox, f));
  await ev(`localStorage.clear(); true`);
  console.log(`no loss: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

// A copy of a noted paragraph inserted above it takes the note's old key (the first of two twins has no suffix). The
// note detaches, and a detached note marks no block, not even the copy that now holds its old key.
async function copyAbove(c, base, board, env) {
  const bad = [], { send, ev } = c, PARA1 = `document.querySelector("#doc > h2 + p")`;
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?annotate=1&theme=light` }); await sleep(1200);
  await ev(`localStorage.clear(); true`); await send("Page.reload"); await sleep(1200);
  const p = await ev(at(PARA1)), text = await ev(`${PARA1}.textContent`);
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(250);
  await send("Input.insertText", { text: "Note on the copied paragraph." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(200);
  const md = path.join(board, "design-notes.md"), src = fs.readFileSync(md, "utf8"), line = src.split("\n").find(l => l.trim() && text.startsWith(l.trim().slice(0, 40)));
  if (!line || src.split(`${line}\n`).length !== 2) return bad.concat("copy above: the paragraph's source line was not found once");
  fs.writeFileSync(md, src.replace(`${line}\n`, `${line}\n\n${line}\n`));
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env, stdio: "ignore" });
  await send("Page.reload"); await sleep(1200);
  const got = await ev(`(() => { const n = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k))))[0];
    return { state: n.state, old: n.akey, live: !!document.querySelector(\`#doc [data-akey="\${CSS.escape(n.akey)}"]\`), noted: document.querySelectorAll("#doc .noted").length }; })()`);
  if (got.state !== "detached") bad.push(`copy above: the note is ${got.state}, want detached`);
  if (!got.live) bad.push(`copy above: no block holds the old key ${got.old}, so the case is not tested`);
  if (got.noted) bad.push(`copy above: the detached note marks ${got.noted} block(s)`);
  await ev(`localStorage.clear(); true`);
  console.log(`copy above: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function phone(c, base) {
  const bad = [], { send, ev } = c;
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  for (const [what, sel] of [["paragraph", PARA], ["stacked table row", ROW]]) {
    await send("Page.navigate", { url: `${base}/doc-design-notes.html?theme=light` }); await sleep(1200);
    const p = await ev(at(sel)); await sleep(150);
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] }); await sleep(700);
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
    if (!(await boxNames(c, p.label))) bad.push(`phone: a long press on the ${what} did not open the note box named "${p.label}"`);
    await ev(`document.getElementById("cmpcancel").click(); localStorage.clear(); true`);
  }
  // Annotate on, with one noted block: what the operator sees while marking up a document.
  await send("Page.navigate", { url: `${base}/doc-design-notes.html?annotate=1&theme=light` }); await sleep(1200);
  const p = await ev(at(PARA));
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
  if (!(await boxNames(c, p.label))) bad.push("phone: a tap with Annotate on did not open the note box");
  await send("Input.insertText", { text: "Add the date of the outage." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  await ev(at(PARA)); await sleep(200);
  await shot(c, path.join(out, "doc-notes-390-annotate.png"));
  console.log(`phone 390: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-docnotes-")), board = path.join(root, "demo", "audit", "sample");
  fs.mkdirSync(board, { recursive: true });
  for (const f of ["board.json", "design-notes.md"]) fs.copyFileSync(path.join(dir, "fixtures", f), path.join(board, f));
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, stdio: "ignore" });
  if (embeddedFallback(path.join(board, "doc-design-notes.html"))) { console.error("doc-notes: pandoc is not installed; the check needs a rendered document"); process.exit(2); }
  const port = 47400 + Math.floor(Math.random() * 400), cport = 9300 + Math.floor(Math.random() * 500);
  const server = spawn(process.execPath, [path.join(dir, "server.cjs")], { env: { PATH: process.env.PATH, OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(ok => server.stdout.once("data", ok));
  const token = fs.readFileSync(path.join(root, ".board-token"), "utf8").trim(), base = `http://127.0.0.1:${port}/demo/audit/sample`;
  const udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${cport}`, "about:blank"], { stdio: "ignore" });
  let bad = [];
  try {
    const c = await cdp(cport);
    await c.send("Page.enable");
    await c.send("Page.navigate", { url: `${base}/?k=${token}` }); await sleep(800); // sets the sign-in cookie
    if (shots) fs.mkdirSync(out, { recursive: true });
    bad = bad.concat(await desktop(c, base, path.join(board, "feedback", "inbox")));
    bad = bad.concat(await oneBatch(c, base, path.join(board, "feedback", "inbox")));
    bad = bad.concat(await noLoss(c, base, path.join(board, "feedback", "inbox")));
    bad = bad.concat(await phone(c, base));
    bad = bad.concat(await afterEdit(c, base, board, { ...process.env, OPENRIG_BOARDS_ROOT: root }));
    bad = bad.concat(await copyAbove(c, base, board, { ...process.env, OPENRIG_BOARDS_ROOT: root }));
    c.close();
  } finally {
    chrome.kill(); server.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("doc notes: everything holds");
})().catch(e => { console.error(e.message); process.exit(2); });

function embeddedFallback(file) {
  const m = /<script id="board" type="application\/json">\n([\s\S]*?)\n<\/script>/.exec(fs.readFileSync(file, "utf8"));
  return !m || !!JSON.parse(m[1]).doc.fallback;
}
