#!/usr/bin/env node
// A standalone export in headless Chrome: a scratch board with an agreed document (a wide table, a long code line, two
// settled cards, links of every kind), exported with `board.cjs export` against a synthetic projects root.
//
//   node tests/export.check.cjs [--out <dir>] [--shots]
//
// The file opened from disk makes no request besides itself (network watched), runs no script and fits 1440 and 390
// without sideways scrolling. In print (A4 and US Letter widths) nothing is wider than the page, and both PDFs print.
// Exit 0 when everything holds, 1 with the failures.
// Chrome: $CHROME, else the macOS app path, else `google-chrome` on PATH. Needs Node 22, pandoc and gitleaks.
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

const DOC = `---
id: retry-adr
title: "Retry budget: per partner"
type: adr
status: agreed
---

# Retry budget: per partner

Read [the guide](https://example.com/guide), [the design notes](doc-design-notes.html) and [Consequences](#consequences).

## Context

The sync worker retried every failed call with no upper bound.

| Option | Load on the partner | State we keep | Recovery after an outage | Cost to run per month |
|---|---|---|---|---|
| Fixed per job | Unbounded across jobs | None | Slow, retries pile up behind each other | Lowest of the three options |
| Shared per partner | Bounded | One counter per partner | Fast, the budget refills on a timer | Medium |

\`\`\`
retry_budget: { per_partner: 120, refill_every: 60s, on_empty: "queue and alert the on-call engineer before anything else happens" }
\`\`\`

## Decision

:::question
Which retry budget should the sync worker use?

- [ ] Fixed per job
- [x] Shared per partner

Answered: someone, 2026-12-17
:::

:::question-text
What should the release note say?

Answer: Retries now pause per partner when its budget runs out.
Answered: someone, 2026-12-16
:::

## Consequences

One counter per partner, kept in the queue's store.
`;

async function cdp(port) {
  let ws;
  for (let i = 0; i < 50 && !ws; i++) {
    try { ws = (await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json()).webSocketDebuggerUrl; } catch { await sleep(100); }
  }
  if (!ws) throw new Error("Chrome did not open its debugging port");
  const sock = new WebSocket(ws); await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = no; });
  let id = 0; const wait = new Map(), events = [];
  sock.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } else if (d.method) events.push(d); };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); sock.send(JSON.stringify({ id, method, params })); });
  const ev = async expr => (await send("Runtime.evaluate", { expression: expr, returnByValue: true })).result.value;
  return { send, ev, events, close: () => sock.close() };
}

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-export-")), board = path.join(root, "demo", "audit", "sample"), projects = path.join(root, "projects");
  fs.mkdirSync(board, { recursive: true });
  fs.mkdirSync(path.join(projects, "orgs", "demo"), { recursive: true });
  fs.writeFileSync(path.join(projects, "orgs", "demo", "org.yaml"), "id: demo\nname: Demo Works\n");
  const data = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  fs.writeFileSync(path.join(board, "board.json"), JSON.stringify({ ...data, docs: [{ id: "retry-adr", src: "retry-adr.md" }] }, null, 2));
  fs.writeFileSync(path.join(board, "retry-adr.md"), DOC);
  const file = path.join(board, "export-retry-adr.html");
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "export", "demo/audit/sample", "retry-adr", "--html", "--root", projects], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, stdio: "inherit" });
  const cport = 11300 + Math.floor(Math.random() * 500), udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${cport}`, "about:blank"], { stdio: "ignore" });
  const bad = [];
  try {
    const c = await cdp(cport);
    await c.send("Page.enable"); await c.send("Network.enable"); await c.send("Runtime.enable");
    if (shots) fs.mkdirSync(out, { recursive: true });
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: w < 700 });
      c.events.length = 0;
      await c.send("Page.navigate", { url: `file://${file}` }); await sleep(800);
      const asked = c.events.filter(e => e.method === "Network.requestWillBeSent").map(e => e.params.request.url).filter(u => u !== `file://${file}`);
      if (asked.length) bad.push(`${w}: the page asked for ${asked.join(", ")}`);
      const page = await c.ev(`({ scripts: document.scripts.length, wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, rows: document.querySelectorAll("table.decisions tbody tr").length, bare: [...document.querySelectorAll("table")].filter(t => !t.parentElement.matches("div.wide")).length, title: document.title })`);
      if (page.bare) bad.push(`${w}: ${page.bare} table(s) outside div.wide`);
      if (page.scripts) bad.push(`${w}: ${page.scripts} script(s) on the page`);
      if (page.wide) bad.push(`${w}: the page scrolls sideways`);
      if (page.rows !== 2 || page.title !== "Retry budget: per partner") bad.push(`${w}: the page is ${JSON.stringify(page)}`);
      if (shots) fs.writeFileSync(path.join(out, `export-${w}.png`), Buffer.from((await c.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false })).data, "base64"));
    }
    await c.send("Emulation.setEmulatedMedia", { media: "print" });
    // The printable width at 96 px per inch: the paper less the page's 18 mm margins on each side.
    for (const [paper, inches] of [["A4", 8.27], ["Letter", 8.5]]) {
      const width = Math.floor((inches - 2 * 18 / 25.4) * 96);
      await c.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await sleep(200);
      const over = await c.ev(`[...document.querySelectorAll("main *")].filter(el => el.getBoundingClientRect().right > ${width} + 1).map(el => el.tagName).slice(0, 5)`);
      if (over.length) bad.push(`print ${paper}: wider than the page: ${over.join(", ")}`);
      const pdf = await c.send("Page.printToPDF", { paperWidth: inches, paperHeight: paper === "A4" ? 11.69 : 11, printBackground: true });
      if (!pdf.data || Buffer.from(pdf.data, "base64").length < 1000) bad.push(`print ${paper}: no PDF`);
      if (shots) fs.writeFileSync(path.join(out, `export-${paper}.pdf`), Buffer.from(pdf.data, "base64"));
    }
    c.close();
  } finally {
    chrome.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("export: everything holds");
})().catch(e => { console.error(e); process.exit(1); });
