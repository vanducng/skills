#!/usr/bin/env node
// An idea from a note to the board's ideas document, in headless Chrome against a real server.cjs on a scratch root
// (signed in with the board token), with pandoc.
//
//   node tests/ideas.check.cjs [--out <dir>] [--shots]
//
// Note (1440): on a document, a paragraph's note box offers Idea; an idea note saved and sent reaches feedback/inbox as
// kind "idea" with its words. The seat's step: `board.cjs idea --feedback <batch> --note <note>` adds it to ideas.md.
// Board: the Documents card lists Ideas with "1 new", and its page shows the words, the date, where it came from and
// "Status: new". Phone (390): the note box's five kinds (Change, Comment, Question, Idea, Chat) fit on one line.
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
const WORDS = "Show each partner's retry budget on the board.";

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
const load = async (c, url) => { await c.send("Page.navigate", { url }); await sleep(1200); };
const size = (c, w, h) => c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: w < 700 ? 2 : 1, mobile: w < 700 });
async function noteOn(c, selector) {
  const p = await c.ev(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect(); return { x: r.left + 60, y: r.top + 10 }; })()`);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(300);
}
const kinds = c => c.ev(`[...document.querySelectorAll("#cmp-kind button")].filter(b => !b.hidden).map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : ""))`);

async function note(c, board, root) {
  const bad = [], inbox = path.join(board, "feedback", "inbox");
  await size(c, 1440, 900);
  await load(c, `${base(c)}/doc-design-notes.html?annotate=1&theme=light`);
  await c.ev(`localStorage.clear(); true`); await c.send("Page.reload"); await sleep(1200);
  await noteOn(c, "#doc > h2 + p");
  await c.ev(`document.querySelector('#cmp-kind [data-k="idea"]').click(); true`); await sleep(150);
  const k = await kinds(c);
  if (JSON.stringify(k) !== '["Change","Comment","Question","Idea*","Chat"]') bad.push(`note: the note box offers ${JSON.stringify(k)}`);
  const ph = await c.ev(`document.getElementById("cmp-text").placeholder`);
  if (!/^The idea, in your words/.test(ph)) bad.push(`note: an idea's box says "${ph}"`);
  await c.send("Input.insertText", { text: WORDS });
  await c.ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  const before = new Set(fs.existsSync(inbox) ? fs.readdirSync(inbox) : []);
  await c.ev(`document.getElementById("send").click(); true`);
  let files = [];
  for (let i = 0; i < 50 && !files.length; i++) { await sleep(100); files = fs.existsSync(inbox) ? fs.readdirSync(inbox).filter(f => f.endsWith(".json") && !before.has(f)) : []; }
  const batch = files[0] && JSON.parse(fs.readFileSync(path.join(inbox, files[0]), "utf8")), n = batch && batch.notes[0];
  if (!n || n.kind !== "idea" || n.text !== WORDS) { bad.push(`send: the inbox holds ${JSON.stringify(n || null)}`); return bad; }
  // The seat's step, as the bridge prompt tells it.
  const said = execFileSync(process.execPath, [path.join(dir, "board.cjs"), "idea", "demo/audit/sample", "--feedback", batch.id, "--note", n.id], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, encoding: "utf8" });
  if (!said.includes(`idea added to ideas.md: ${WORDS}`)) bad.push(`seat: board.cjs idea said ${said}`);
  await load(c, `${base(c)}/?theme=light`);
  const row = await c.ev(`(() => { const a = [...document.querySelectorAll("#documents .docrow")].find(a => a.getAttribute("href") === "doc-ideas.html"); return a ? [a.querySelector(".lt").textContent, a.querySelector(".lu").textContent, a.querySelector(".pill").textContent] : null; })()`);
  if (JSON.stringify(row) !== '["Ideas","ideas · 1 new","draft"]') bad.push(`index: the ideas row is ${JSON.stringify(row)}`);
  await c.ev(`document.getElementById("documents").scrollIntoView({ block: "start", behavior: "instant" }); window.scrollBy({ top: -80, behavior: "instant" }); true`); await sleep(300);
  await shot(c, path.join(out, "ideas-index-1440.png"));
  await load(c, `${base(c)}/doc-ideas.html?theme=light`);
  const item = await c.ev(`(() => { const li = document.querySelector("#doc > ul > li"); return li ? li.innerText.split("\\n").map(s => s.trim()).filter(Boolean) : null; })()`);
  const want = [WORDS, `Date: ${new Date().toISOString().slice(0, 10)}`, `From: note ${n.id} in feedback ${batch.id}, on ${n.anchor}`, "Status: new"];
  if (JSON.stringify(item) !== JSON.stringify(want)) bad.push(`ideas page: the item reads ${JSON.stringify(item)}`);
  await shot(c, path.join(out, "ideas-doc-1440.png"));
  await size(c, 390, 844);
  await load(c, `${base(c)}/doc-ideas.html?theme=light`);
  await shot(c, path.join(out, "ideas-doc-390.png"));
  console.log(`note to idea: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function phone(c) {
  const bad = [];
  await size(c, 390, 844);
  await c.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await load(c, `${base(c)}/doc-design-notes.html?annotate=1&theme=light`);
  await noteOn(c, "#doc > h2 + p");
  await c.ev(`document.querySelector('#cmp-kind [data-k="idea"]').click(); true`); await sleep(200);
  const fit = await c.ev(`(() => { const seg = document.getElementById("cmp-kind"), s = seg.getBoundingClientRect(), bs = [...seg.querySelectorAll("button")].filter(b => !b.hidden).map(b => b.getBoundingClientRect());
    return { n: bs.length, rows: new Set(bs.map(b => Math.round(b.top))).size, inside: bs.every(b => b.left >= s.left - 0.5 && b.right <= s.right + 0.5), within: s.right <= innerWidth, scroll: seg.scrollWidth <= seg.clientWidth + 1 }; })()`);
  if (fit.n !== 5 || fit.rows !== 1 || !fit.inside || !fit.within || !fit.scroll) bad.push(`phone: the five kinds do not fit on one line: ${JSON.stringify(fit)}`);
  await shot(c, path.join(out, "ideas-composer-390.png"));
  await c.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  console.log(`phone: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

let BASE = "";
const base = () => BASE;

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-ideas-")), board = path.join(root, "demo", "audit", "sample");
  fs.mkdirSync(board, { recursive: true });
  const data = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  fs.writeFileSync(path.join(board, "board.json"), JSON.stringify(data, null, 2));
  fs.copyFileSync(path.join(dir, "fixtures", "design-notes.md"), path.join(board, "design-notes.md"));
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, stdio: "ignore" });
  const port = 48600 + Math.floor(Math.random() * 400), cport = 10800 + Math.floor(Math.random() * 500);
  const server = spawn(process.execPath, [path.join(dir, "server.cjs")], { env: { PATH: process.env.PATH, OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(ok => server.stdout.once("data", ok));
  const token = fs.readFileSync(path.join(root, ".board-token"), "utf8").trim();
  BASE = `http://127.0.0.1:${port}/demo/audit/sample`;
  const udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${cport}`, "about:blank"], { stdio: "ignore" });
  let bad = [];
  try {
    const c = await cdp(cport);
    await c.send("Page.enable");
    await c.send("Page.navigate", { url: `${BASE}/?k=${token}` }); await sleep(800);
    if (shots) fs.mkdirSync(out, { recursive: true });
    bad = bad.concat(await note(c, board, root));
    bad = bad.concat(await phone(c));
    c.close();
  } finally {
    chrome.kill(); server.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("ideas: everything holds");
})().catch(e => { console.error(e); process.exit(1); });
