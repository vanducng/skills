#!/usr/bin/env node
// Index notes keyed by row text, and change dots on documents, in headless Chrome against a real server.cjs on a
// scratch root (the fixture board and its document, rendered with pandoc).
//
//   node tests/index-keys.check.cjs [--out <dir>] [--shots]
//
// Index (1440): notes on a log row and a fact, and two notes kept under the old position keys (l:1, f:2). The seat adds
// a row on top and a fact in the middle: every note stays on its row and the old ones move to theirs. Editing the noted
// log row detaches its note (it marks nothing; Changes lists it); restoring the text keeps it again. On the next visit
// the new fact has a change dot.
// No loss: while every notes write throws, a load marks the migrated rows and changes nothing stored; three loads
// after that keep the same note ids. An old note whose label two rows share is detached, unless its quote picks one.
// Twins: a note on the second of two identical log rows detaches when one is added above or deleted, never moving to
// the other, and is kept again when the count is back.
// Document: the first visit and a visit with nothing changed have no dots. After an edit, the next visit dots the
// edited paragraph and a new one, the bar says "2 changed, 1 removed since your last visit" and goes to the first; a
// reload keeps them; the visit after has none. A corrupt or foreign seen store (malformed JSON, non-string keys, an
// array, null, a string, a non-object entry) draws the page with no dots and stores the visit. Seen keys of a document
// the board no longer lists are dropped, and a document of 2100 blocks keeps 2000 (a reload within its first visit,
// after an edit, shows no dots).
// Captures at 1440 and 390 with --shots.
// Exit 0 when everything holds, 1 with the failures.
// Chrome: $CHROME, else the macOS app path, else `google-chrome` on PATH. Needs Node 22 (global WebSocket) and pandoc.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");

const args = process.argv.slice(2);
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : os.tmpdir();
const shots = args.includes("--shots");
const dir = path.join(__dirname, "..");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(p => fs.existsSync(p)) || "google-chrome";
const sleep = ms => new Promise(r => setTimeout(r, ms));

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

async function shot(c, file) { if (shots) fs.writeFileSync(file, Buffer.from((await c.send("Page.captureScreenshot", { format: "png" })).data, "base64")); }
const load = async (c, url) => { await c.send("Page.navigate", { url }); await sleep(1100); };
const reload = async c => { await c.send("Page.reload"); await sleep(1100); };
const newVisit = async c => { await c.ev(`sessionStorage.clear(); true`); await reload(c); };
// The page's own storage keys, as it builds them from its path.
const KEYS = `const dir = location.pathname.replace(/[^/]*\\.html$/, "").replace(/\\/?$/, "/"), store = "board-notes:" + dir, docSeenKey = "board-docseen:" + dir;`;
const inPage = expr => `(() => { ${KEYS} return (${expr}); })()`;
const notesNow = c => c.ev(inPage(`JSON.parse(localStorage.getItem(store) || "[]")`));

function makeBoard(board, env) {
  const file = path.join(board, "board.json");
  return {
    edit(fn) { const b = JSON.parse(fs.readFileSync(file, "utf8")); fn(b); fs.writeFileSync(file, JSON.stringify(b, null, 2)); this.render(); },
    render() { execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env, stdio: "ignore" }); },
  };
}

// A click on a row with Annotate on, then a note saved for it.
async function noteOn(c, sel, text) {
  const p = await c.ev(`(() => { const el = ${sel}; el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect();
    return { x: r.left + Math.min(r.width / 2, 120), y: r.top + Math.min(r.height / 2, 12) }; })()`);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(250);
  if (!(await c.ev(`document.getElementById("composer").classList.contains("on")`))) return false;
  await c.send("Input.insertText", { text });
  await c.ev(`document.getElementById("cmpsave").click(); true`); await sleep(200);
  return true;
}

async function index(c, base, bd) {
  const bad = [], fx = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  const LOG2 = fx.log[1], FACT3 = fx.facts[2];
  await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await load(c, `${base}/?annotate=1&theme=light`);
  await c.ev(`localStorage.clear(); sessionStorage.clear(); true`); await reload(c);
  // Two notes from before text keys: on the second log row and the third fact, by position.
  await c.ev(inPage(`localStorage.setItem(store, JSON.stringify([
    { id: "old-l", kind: "change", akey: "l:1", anchor: ${JSON.stringify(`Done log › ${LOG2[0]}`)}, quote: "", text: "old log note" },
    { id: "old-f", kind: "change", akey: "f:2", anchor: ${JSON.stringify(`Facts › ${FACT3[0].slice(0, 40)}`)}, quote: "", text: "old fact note" }])), true`));
  await reload(c);
  if (!(await noteOn(c, `document.querySelectorAll(".lrow")[3]`, "Note on the fourth log row."))) bad.push("index: no note box on a log row");
  if (!(await noteOn(c, `document.querySelectorAll(".frow")[0]`, "Note on the first fact."))) bad.push("index: no note box on a fact");
  // Each note is on the row of its label, and that row is marked.
  const onRows = async when => {
    const got = await c.ev(inPage(`(() => { const ns = JSON.parse(localStorage.getItem(store) || "[]");
      return ns.map(n => { const el = [...document.querySelectorAll(".lrow, .frow")].find(r => r.dataset.akey === n.akey);
        return { id: n.id, akey: n.akey, state: n.state || "", label: el && el.dataset.label, anchor: n.anchor, noted: !!(el && el.classList.contains("noted")) }; }); })()`));
    if (got.length !== 4) bad.push(`index ${when}: ${got.length} notes, want 4`);
    for (const n of got) {
      if (n.state) bad.push(`index ${when}: note ${n.id} is ${n.state}`);
      else if (n.label !== n.anchor || !n.noted) bad.push(`index ${when}: note ${n.id} (${n.akey}) is on "${n.label}", want a marked "${n.anchor}"`);
      if (/^[lf]:\d+$/.test(n.akey)) bad.push(`index ${when}: note ${n.id} keeps the position key ${n.akey}`);
    }
    return got;
  };
  const first = await onRows("before the edit");
  // The seat adds a log row and a fact on top.
  // The new row has the first row's time, so two rows share that label (used by the no-loss part below).
  bd.edit(b => { b.log.unshift([fx.log[0][0], "A new row on top", "e"]); b.facts.splice(1, 0, ["A new fact in the middle", "src"]); });
  await reload(c);
  const after = await onRows("after rows were added on top");
  if (JSON.stringify(after.map(n => n.akey)) !== JSON.stringify(first.map(n => n.akey))) bad.push("index: a key changed when rows were added on top");
  // The seat edits the noted log row: its note detaches and marks nothing.
  const LOG4 = fx.log[3];
  bd.edit(b => { b.log[4] = [LOG4[0], `${LOG4[1]}, edited`, LOG4[2]]; });
  await reload(c);
  const det = await c.ev(inPage(`(() => { const n = JSON.parse(localStorage.getItem(store)).find(x => x.text === "Note on the fourth log row.");
    return { state: n.state, marks: !!document.querySelector(\`.lrow.noted[data-label="\${CSS.escape(n.anchor)}"]\`) }; })()`));
  if (det.state !== "detached") bad.push(`index: the note on an edited row is ${det.state}, want detached`);
  if (det.marks) bad.push("index: the detached note still marks its row");
  await c.ev(`document.getElementById("sheet").classList.contains("on") || document.getElementById("annot").click(); true`); await sleep(300);
  const sub = await c.ev(`(document.querySelector("#notelist .nsub") || {}).textContent`);
  if (sub !== "Detached (1)") bad.push(`index: the sheet's detached heading is "${sub}"`);
  await shot(c, path.join(out, "index-1440-detached.png"));
  await c.ev(`document.getElementById("sheet").classList.contains("on") && document.getElementById("annot").click(); true`); await sleep(200);
  // The text comes back: the note is kept again.
  bd.edit(b => { b.log[4] = LOG4; });
  await reload(c);
  await onRows("after the row's text came back");
  // Next visit: the fact added since the last one has a change dot.
  await newVisit(c);
  const facts = await c.ev(`[...document.querySelectorAll(".frow[data-changed]")].map(r => r.querySelector("p").textContent.replace(/^\\W+/, "").trim())`);
  if (JSON.stringify(facts) !== JSON.stringify([])) bad.push(`index: on a visit with no change, facts with dots: ${facts.join("; ")}`);
  bd.edit(b => { b.facts.unshift(["Another fact since the last visit", "src"]); });
  await newVisit(c);
  const dots = await c.ev(`[...document.querySelectorAll(".frow[data-changed]")].map(r => r.textContent)`);
  if (dots.length !== 1 || !dots[0].includes("Another fact since the last visit")) bad.push(`index: facts with a change dot: ${JSON.stringify(dots)}`);
  if (!(await c.ev(`!!document.querySelector(".frow[data-changed] .newdot")`))) bad.push("index: the new fact has no dot");
  await c.ev(`document.getElementById("facts").scrollIntoView({ block: "start", behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "index-1440-fact-dot.png"));
  await c.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await reload(c);
  await c.ev(`document.getElementById("facts").scrollIntoView({ block: "start", behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "index-390-fact-dot.png"));
  console.log(`index keys: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

// While every notes write throws, the old keys stay stored; later loads migrate them once and lose nothing.
async function noLoss(c, base) {
  const bad = [];
  await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await load(c, `${base}/?theme=light`);
  await c.ev(`localStorage.clear(); true`);
  const label = await c.ev(`document.querySelectorAll(".lrow")[2].dataset.label`);
  // Two rows share the label of d and e (the index part added one at the first row's time): d has no quote, so it is
  // ambiguous; e's quote fits one of them.
  const twin = await c.ev(`document.querySelectorAll(".lrow")[0].dataset.label`);
  const old = [{ id: "a", kind: "change", akey: "l:2", anchor: label, quote: "", text: "a" }, { id: "b", kind: "change", akey: "l:99", anchor: "Done log › nowhere", quote: "", text: "b" },
    { id: "c", kind: "change", akey: "s:M1.1", anchor: "M1.1", quote: "", text: "c" }, { id: "d", kind: "change", akey: "l:0", anchor: twin, quote: "", text: "d" },
    { id: "e", kind: "change", akey: "l:0", anchor: twin, quote: "delivery table filters", text: "e" }];
  await c.ev(inPage(`localStorage.setItem(store, ${JSON.stringify(JSON.stringify(old))}), true`));
  const { identifier } = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `{ const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith("board-notes:")) throw new Error("quota"); return set.call(this, k, v); }; }` });
  await reload(c);
  const during = await c.ev(inPage(`{ stored: localStorage.getItem(store), marked: document.querySelectorAll(".lrow")[2].classList.contains("noted") }`));
  if (during.stored !== JSON.stringify(old)) bad.push("no loss: a failed write changed the stored notes");
  if (!during.marked) bad.push("no loss: with writes failing, the page does not mark the migrated row");
  await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  let prev = null;
  for (let i = 1; i <= 3; i++) {
    await reload(c);
    const ns = await notesNow(c), ids = ns.map(n => n.id).join(",");
    if (ids !== "a,b,c,d,e") bad.push(`no loss: load ${i} keeps notes ${ids}, want a,b,c,d,e`);
    const a = ns.find(n => n.id === "a") || {}, b = ns.find(n => n.id === "b") || {};
    if (!/^l:[0-9a-f]{8}$/.test(a.akey || "") || a.state) bad.push(`no loss: load ${i}: note a is ${a.akey} ${a.state || ""}`);
    if (b.state !== "detached" || b.akey !== "l:99") bad.push(`no loss: load ${i}: note b is ${b.akey} ${b.state || ""}, want l:99 detached`);
    const d = ns.find(n => n.id === "d") || {}, e = ns.find(n => n.id === "e") || {};
    if (d.state !== "detached" || d.akey !== "l:0") bad.push(`no loss: load ${i}: the ambiguous note d is ${d.akey} ${d.state || ""}, want l:0 detached`);
    const eRow = await c.ev(`(() => { const r = [...document.querySelectorAll(".lrow")].find(x => x.dataset.akey === ${JSON.stringify(e.akey || "")}); return r ? r.dataset.text : ""; })()`);
    if (e.state || !eRow.includes("delivery table filters")) bad.push(`no loss: load ${i}: note e (quote "delivery table filters") is on "${eRow}" ${e.state || ""}`);
    if (prev && JSON.stringify(ns) !== prev) bad.push(`no loss: load ${i} changed the notes again`);
    prev = JSON.stringify(ns);
  }
  await c.ev(`localStorage.clear(); true`);
  console.log(`no loss: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

// Two log rows with one text: a note on the second detaches when an identical row is added above or one is deleted,
// and is kept again when the count is back. It never moves to the other twin.
async function twinRows(c, base, bd) {
  const bad = [], X = ["2026-11-10 10:00", "The same row twice", "e"];
  await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  bd.edit(b => { b.log.unshift(X, ["2026-11-10 09:00", "Between the twins", "e"], X); });
  await load(c, `${base}/?annotate=1&theme=light`);
  await c.ev(`localStorage.clear(); true`); await reload(c);
  if (!(await noteOn(c, `document.querySelectorAll(".lrow")[2]`, "Note on the second twin."))) return bad.concat("twins: no note box on the second twin");
  const state = () => c.ev(inPage(`(() => { const n = JSON.parse(localStorage.getItem(store))[0], rows = [...document.querySelectorAll(".lrow")];
    return { akey: n.akey, twins: n.twins, state: n.state || "", noted: rows.map((r, i) => r.classList.contains("noted") ? i : -1).filter(i => i >= 0) }; })()`));
  const first = await state();
  if (!/^l:[0-9a-f]{8}\.2$/.test(first.akey) || first.twins !== 2 || first.noted.join() !== "2") bad.push(`twins: the note is ${JSON.stringify(first)}, want the .2 key, twins 2, row 2 marked`);
  const check = async (what, want, rowsMarked) => {
    await reload(c);
    const s = await state();
    if (s.state !== want || s.akey !== first.akey || s.noted.join() !== rowsMarked) bad.push(`twins: ${what}: ${JSON.stringify(s)}, want ${want || "kept"} on ${first.akey}, rows marked [${rowsMarked}]`);
  };
  bd.edit(b => { b.log.unshift(X); });
  await check("an identical row added above", "detached", "");
  bd.edit(b => { b.log.shift(); });
  await check("the count is back", "", "2");
  bd.edit(b => { b.log.shift(); });
  await check("the identical row above deleted", "detached", "");
  bd.edit(b => { b.log.shift(); b.log.shift(); });
  await c.ev(`localStorage.clear(); true`);
  console.log(`twins: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function docDots(c, base, board, bd) {
  const bad = [], md = path.join(board, "design-notes.md"), src = fs.readFileSync(md, "utf8");
  const dotted = () => c.ev(`[...document.querySelectorAll("#doc [data-changed]")].map(e => e.textContent.trim().slice(0, 40))`);
  const bar = () => c.ev(`(document.getElementById("docchanged") || {}).textContent || ""`);
  await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await load(c, `${base}/doc-design-notes.html?theme=light`);
  await c.ev(inPage(`localStorage.clear(), sessionStorage.clear(), localStorage.setItem(docSeenKey, JSON.stringify({ "gone-doc": { keys: ["doc:gone-doc/p#00000000"], base: null } })), true`));
  await reload(c);
  if ((await dotted()).length || (await bar())) bad.push("doc: the first visit shows dots");
  // A corrupt or foreign store draws the page with no dots: malformed JSON, then keys that are not strings.
  const drawn = () => c.ev(`!document.querySelector(".emptycard[role=alert]") && document.querySelectorAll("#doc [data-akey]").length > 0`);
  for (const [what, raw] of [["malformed JSON", "{not json"], ["non-string keys", JSON.stringify({ "design-notes": { keys: [1, null, {}], base: [2] } })],
    ["an array", "[1,2]"], ["null", "null"], ["a string", JSON.stringify("x")], ["a non-object entry", JSON.stringify({ "design-notes": 7 })]]) {
    await c.ev(inPage(`localStorage.setItem(docSeenKey, ${JSON.stringify(raw)}), true`));
    await newVisit(c);
    if (!(await drawn())) bad.push(`doc: a seen store with ${what} breaks the page`);
    if ((await dotted()).length || (await bar())) bad.push(`doc: a seen store with ${what} shows dots`);
    const clean = await c.ev(inPage(`(() => { try { const all = JSON.parse(localStorage.getItem(docSeenKey)), k = all && all["design-notes"] && all["design-notes"].keys;
      return !Array.isArray(all) && Array.isArray(k) && k.length === document.querySelectorAll("#doc [data-akey]").length && k.every(x => typeof x === "string"); } catch { return false; } })()`));
    if (!clean) bad.push(`doc: after a seen store with ${what}, the visit is not stored`);
    await reload(c);
    if (!(await drawn()) || (await dotted()).length) bad.push(`doc: after a seen store with ${what}, a reload breaks or dots`);
  }
  await newVisit(c);
  if ((await dotted()).length || (await bar())) bad.push("doc: a visit with nothing changed shows dots");
  const edit = (from, to) => { const s = fs.readFileSync(md, "utf8"); if (s.split(from).length !== 2) throw new Error(`doc edit: "${from.slice(0, 30)}" not found once`); fs.writeFileSync(md, s.replace(from, to)); };
  edit("The sync worker retries every failed call", "Today the sync worker retries every failed call");
  edit("- Nobody is paged until the queue is already full.\n", "");
  edit("3. Remove the old unbounded retry path.\n", "3. Remove the old unbounded retry path.\n\nA paragraph added since the last visit.\n");
  bd.render();
  await newVisit(c);
  const d = await dotted(), b = await bar();
  const want = ["Today the sync worker retries every fail", "A paragraph added since the last visit."];
  if (JSON.stringify(d) !== JSON.stringify(want)) bad.push(`doc: dots on ${JSON.stringify(d)}, want ${JSON.stringify(want)}`);
  if (b !== "2 changed, 1 removed since your last visit") bad.push(`doc: the bar says "${b}"`);
  await shot(c, path.join(out, "doc-1440-changed.png"));
  await c.ev(`window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }); true`); await sleep(200);
  await c.ev(`const b = document.getElementById("docchanged"); b && b.click(); true`); await sleep(1500); // the page scrolls smoothly
  const seen = await c.ev(`(() => { const el = document.querySelector("#doc [data-changed]"), r = el && el.getBoundingClientRect(); return !!r && r.top >= 0 && r.bottom <= innerHeight; })()`);
  if (!seen) bad.push("doc: the bar does not go to the first changed block");
  await reload(c);
  if ((await dotted()).length !== 2) bad.push("doc: a reload within the visit loses the dots");
  await c.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await reload(c);
  await c.ev(`window.scrollTo(0, 0); true`); await sleep(200);
  await shot(c, path.join(out, "doc-390-changed.png"));
  await c.ev(`const el = document.querySelector("#doc [data-changed]"); el && el.scrollIntoView({ block: "center", behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "doc-390-dot.png"));
  await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await newVisit(c);
  if ((await dotted()).length || (await bar())) bad.push("doc: the visit after shows dots with nothing changed");
  const stored = await c.ev(inPage(`(() => { const all = JSON.parse(localStorage.getItem(docSeenKey)); return { ids: Object.keys(all), n: all["design-notes"].keys.length, blocks: document.querySelectorAll("#doc [data-akey]").length }; })()`));
  if (stored.ids.join(",") !== "design-notes") bad.push(`doc: seen keys kept for ${stored.ids.join(",")}, want design-notes only`);
  if (stored.n !== stored.blocks) bad.push(`doc: ${stored.n} seen keys for ${stored.blocks} blocks`);
  fs.writeFileSync(md, src);
  // A long document keeps at most 2000 keys, and the blocks past them get no dot.
  fs.writeFileSync(path.join(board, "long.md"), `# Long\n\n${Array.from({ length: 2100 }, (_, i) => `Line ${i + 1} of the long document.`).join("\n\n")}\n`);
  bd.edit(b => { b.docs.push({ id: "long", src: "long.md" }); });
  await load(c, `${base}/doc-long.html?theme=light`); await sleep(800);
  fs.writeFileSync(path.join(board, "long.md"), fs.readFileSync(path.join(board, "long.md"), "utf8").replace("Line 1 of", "Line one of"));
  bd.render();
  await reload(c); await sleep(800);
  if (await c.ev(`document.querySelectorAll("#doc [data-changed]").length`)) bad.push("doc: a reload within the first visit shows dots after an edit");
  await newVisit(c); await sleep(800);
  const long = await c.ev(inPage(`{ n: JSON.parse(localStorage.getItem(docSeenKey)).long.keys.length, blocks: document.querySelectorAll("#doc [data-akey]").length, dots: document.querySelectorAll("#doc [data-changed]").length }`));
  if (long.blocks < 2100 || long.n !== 2000) bad.push(`doc: the long document keeps ${long.n} keys for ${long.blocks} blocks, want 2000`);
  if (long.dots) bad.push(`doc: ${long.dots} blocks past the cap have dots`);
  console.log(`doc dots: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

function embeddedFallback(file) {
  const m = /<script id="board" type="application\/json">\n([\s\S]*?)\n<\/script>/.exec(fs.readFileSync(file, "utf8"));
  return !m || !!JSON.parse(m[1]).doc.fallback;
}

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-indexkeys-")), board = path.join(root, "demo", "audit", "sample");
  fs.mkdirSync(board, { recursive: true });
  for (const f of ["board.json", "design-notes.md"]) fs.copyFileSync(path.join(dir, "fixtures", f), path.join(board, f));
  const env = { ...process.env, OPENRIG_BOARDS_ROOT: root }, bd = makeBoard(board, env);
  bd.render();
  if (embeddedFallback(path.join(board, "doc-design-notes.html"))) { console.error("index-keys: pandoc is not installed; the check needs a rendered document"); process.exit(2); }
  const port = 47800 + Math.floor(Math.random() * 400), cport = 9800 + Math.floor(Math.random() * 500);
  const server = spawn(process.execPath, [path.join(dir, "server.cjs")], { env: { PATH: process.env.PATH, OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(ok => server.stdout.once("data", ok));
  const token = fs.readFileSync(path.join(root, ".board-token"), "utf8").trim(), base = `http://127.0.0.1:${port}/demo/audit/sample`;
  const udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${cport}`, "about:blank"], { stdio: "ignore" });
  let bad = [];
  try {
    const c = await cdp(cport);
    await c.send("Page.enable");
    await c.send("Page.navigate", { url: `${base}/?k=${token}` }); await sleep(800);
    if (shots) fs.mkdirSync(out, { recursive: true });
    bad = bad.concat(await index(c, base, bd));
    bad = bad.concat(await noLoss(c, base));
    bad = bad.concat(await twinRows(c, base, bd));
    bad = bad.concat(await docDots(c, base, board, bd));
    c.close();
  } finally {
    chrome.kill(); server.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("index keys: everything holds");
})().catch(e => { console.error(e); process.exit(1); });
