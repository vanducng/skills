#!/usr/bin/env node
// Document headers on the board, in headless Chrome against a real server.cjs on a scratch root: the fixture board with
// five documents, one per status, in two stages (rendered with pandoc).
//
//   node tests/lifecycle.check.cjs [--out <dir>] [--shots]
//
// Index (1440): the Documents card groups the documents by stage, each with its status, a superseded one last in its
// group. Waiting on you lists the open questions of the review document only, not those of the draft.
// Agreed page: the bar shows the type and the status. A note saved there and not sent gives "1 note not sent: agreed is
// checked on sent notes only."; a batch with a note on it whose send was aborted adds "1 note from an unfinished send
// was never applied." (read from the board thread, signed in). A review page shows neither. Captures at 1440 and 390.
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
const load = async (c, url) => { await c.send("Page.navigate", { url }); await sleep(1200); };
const size = (c, w, h) => c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: w < 700 ? 2 : 1, mobile: w < 700 });

// [id, type, status, stage, body]: the bodies come from the fixtures, without their headers.
const body = f => fs.readFileSync(path.join(dir, "fixtures", f), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
const DOCS = [
  ["brief", "idea", "draft", "Discovery", () => body("questions.md").replace("# Sync worker: open questions", "# Sync worker: first ideas")],
  ["questions", "decision-sheet", "review", "Discovery", () => body("questions.md")],
  ["design-notes", "design", "agreed", "Build", () => body("design-notes.md")],
  ["old-design", "design", "superseded", "Build", () => "# Retry budget: first draft\n\nReplaced by the design notes.\n"],
  ["runbook", "spec", "published", "Build", () => "# Retry budget runbook\n\nWhat to do when the budget runs out.\n"],
];

async function index(c, base) {
  const bad = [];
  await size(c, 1440, 900);
  await load(c, `${base}/?theme=light`);
  const card = await c.ev(`[...document.querySelectorAll("#documents h3")].map(h => ({ g: h.textContent,
    rows: [...h.nextElementSibling.querySelectorAll(".docrow")].map(a => a.querySelector(".lt").textContent + " | " + a.querySelector(".pill").textContent) }))`);
  const want = [{ g: "Discovery", rows: ["Sync worker: first ideas | draft", "Sync worker: open questions | review"] },
    { g: "Build", rows: ["Retry budget: design notes | agreed", "Retry budget runbook | published", "Retry budget: first draft | superseded"] }];
  if (JSON.stringify(card) !== JSON.stringify(want)) bad.push(`index: the Documents card is ${JSON.stringify(card)}`);
  const qs = await c.ev(`[...document.querySelectorAll(".waitq li a")].map(a => a.getAttribute("href"))`);
  if (qs.length !== 3 || !qs.every(h => h.startsWith("doc-questions.html#"))) bad.push(`index: Waiting on you lists ${JSON.stringify(qs)}, want the 3 questions of the review document`);
  await c.ev(`document.getElementById("documents").scrollIntoView({ block: "start", behavior: "instant" }); window.scrollBy({ top: -80, behavior: "instant" }); true`); await sleep(300);
  await shot(c, path.join(out, "lifecycle-index-1440.png"));
  await size(c, 390, 844);
  await load(c, `${base}/?theme=light`);
  await c.ev(`document.getElementById("documents").scrollIntoView({ block: "start", behavior: "instant" }); window.scrollBy({ top: -70, behavior: "instant" }); true`); await sleep(300);
  await shot(c, path.join(out, "lifecycle-index-390.png"));
  console.log(`index: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function agreed(c, base, board) {
  const bad = [], open = () => c.ev(`(() => { const p = document.getElementById("docopen"); return p && !p.hidden ? p.textContent : ""; })()`);
  await size(c, 1440, 900);
  await load(c, `${base}/doc-design-notes.html?annotate=1&theme=light`);
  await c.ev(`localStorage.clear(); true`); await c.send("Page.reload"); await sleep(1200);
  const bar = await c.ev(`[...document.querySelectorAll(".doccrumb > span")].map(s => s.textContent)`);
  if (!bar.includes("design") || !bar.includes("agreed")) bad.push(`agreed: the bar says ${JSON.stringify(bar)}, want the type and the status`);
  if (await open()) bad.push(`agreed: with nothing unsent or lost the page says "${await open()}"`);
  const p = await c.ev(`(() => { const el = document.querySelector("#doc > h2 + p"); el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect(); return { x: r.left + 60, y: r.top + 10 }; })()`);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(250);
  await c.send("Input.insertText", { text: "A note not sent yet." });
  await c.ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  if (await open() !== "1 note not sent: agreed is checked on sent notes only.") bad.push(`agreed: after a saved note the page says "${await open()}"`);
  // The seat's send of a note on this document was aborted.
  const fb = path.join(board, "feedback"), id = "20261112T095000-lost";
  fs.writeFileSync(path.join(fb, "processing", `${id}.json`), JSON.stringify({ id, received_at: "2026-11-12T09:50:00Z", notes: [{ id: "x", kind: "change", anchor: "A", quote: "", text: "t", key: "doc:design-notes/d-context/p#00000000", state: "kept" }] }));
  fs.writeFileSync(path.join(fb, "status", `${id}.json`), JSON.stringify({ id, state: "aborted", at: "2026-11-12T09:51:00Z" }));
  await c.send("Page.reload"); await sleep(1800);
  const both = await open();
  if (both !== "1 note not sent: agreed is checked on sent notes only. 1 note from an unfinished send was never applied.") bad.push(`agreed: with an aborted send the page says "${both}"`);
  await c.ev(`window.scrollTo({ top: 0, behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "lifecycle-agreed-1440.png"));
  await size(c, 390, 844);
  await c.send("Page.reload"); await sleep(1800);
  await c.ev(`window.scrollTo({ top: 0, behavior: "instant" }); true`); await sleep(200);
  await shot(c, path.join(out, "lifecycle-agreed-390.png"));
  await size(c, 1440, 900);
  await load(c, `${base}/doc-questions.html?theme=light`);
  if (await c.ev(`!!document.getElementById("docopen")`)) bad.push("review: the page carries the agreed note");
  const rbar = await c.ev(`[...document.querySelectorAll(".doccrumb > span")].map(s => s.textContent)`);
  if (!rbar.includes("decision-sheet") || !rbar.includes("review")) bad.push(`review: the bar says ${JSON.stringify(rbar)}`);
  await c.ev(`localStorage.clear(); true`);
  console.log(`agreed page: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

function embeddedFallback(file) {
  const m = /<script id="board" type="application\/json">\n([\s\S]*?)\n<\/script>/.exec(fs.readFileSync(file, "utf8"));
  return !m || !!JSON.parse(m[1]).doc.fallback;
}

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-lifecycle-")), board = path.join(root, "demo", "audit", "sample");
  fs.mkdirSync(board, { recursive: true });
  const data = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  data.docs = DOCS.map(([id]) => ({ id, src: `${id}.md` }));
  fs.writeFileSync(path.join(board, "board.json"), JSON.stringify(data, null, 2));
  for (const [id, type, status, stage, text] of DOCS) fs.writeFileSync(path.join(board, `${id}.md`), `---\nid: ${id}\ntype: ${type}\nstatus: ${status}\nstage: ${stage}\n---\n\n${text()}`);
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, stdio: "ignore" });
  if (embeddedFallback(path.join(board, "doc-design-notes.html"))) { console.error("lifecycle: pandoc is not installed; the check needs rendered documents"); process.exit(2); }
  const port = 48200 + Math.floor(Math.random() * 400), cport = 10300 + Math.floor(Math.random() * 500);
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
    bad = bad.concat(await index(c, base));
    bad = bad.concat(await agreed(c, base, board));
    c.close();
  } finally {
    chrome.kill(); server.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("lifecycle: everything holds");
})().catch(e => { console.error(e); process.exit(1); });
