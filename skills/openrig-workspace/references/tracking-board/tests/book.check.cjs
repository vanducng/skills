#!/usr/bin/env node
// Document book check in headless Chrome: a board with four documents in two stages, plus a one-document board.
//
//   node tests/book.check.cjs
//
//   rail      on a document page the rail is titled Documents: Board overview, then each stage's documents in order,
//             the open one marked aria-current="page" with its h2 and h3 headings under it and no other document's
//   labels    a header's nav is the label; without one, a "Prefix: " every title of the group shares is dropped
//   pager     Previous and Next follow the rail's order across stages; the first has no Previous, the last no Next
//   width     the document column is at most 960px and starts beside the rail (left-aligned)
//   phone     at 390 the menu holds the same book
//   single    a board with one document keeps "On this page"
//   check     `check` names HTML files in the board folder that render did not write, and not export-<id>.html
// Exit 0 when everything holds, 1 with the failures. Chrome: $CHROME, else the macOS app path, else `google-chrome`.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, execFileSync, spawnSync } = require("node:child_process");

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
  let id = 0; const wait = new Map(), errors = [];
  sock.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.id && wait.has(d.id)) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); }
  };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); sock.send(JSON.stringify({ id, method, params })); });
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`page: ${(r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text}`);
    return r.result.value;
  };
  return { send, ev, errors, close: () => sock.close() };
}

const filler = Array.from({ length: 30 }, (_, i) => `Paragraph ${i + 1} of filler so the page scrolls.`).join("\n\n");
const md = (id, title, stage, extra, body) => `---\nid: ${id}\ntype: research\nstatus: draft\nstage: ${stage}\n${extra}---\n\n# ${title}\n\n${body}\n`;

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-book-")), d = path.join(root, "demo", "book", "plan"), one = path.join(root, "demo", "book", "one");
  for (const x of [d, one]) fs.mkdirSync(x, { recursive: true });
  const base = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  fs.mkdirSync(path.join(d, "understanding"));
  fs.writeFileSync(path.join(d, "understanding", "a.md"), md("u-a", "Event agent: intent and flow", "Understanding", "", `Intro.\n\n## Actors\n\n${filler}\n\n### Operator\n\n${filler}\n\n## Flow\n\n${filler}`));
  fs.writeFileSync(path.join(d, "understanding", "b.md"), md("u-b", "Event agent: code map", "Understanding", "", "Intro.\n\n## Per requirement\n\nText."));
  fs.writeFileSync(path.join(d, "understanding", "c.md"), md("u-c", "Event agent: gaps and risks", "Understanding", "", "Intro.\n\n## Gaps\n\nText."));
  fs.writeFileSync(path.join(d, "plan.md"), md("p-a", "A long plan title that would not fit", "Plan", "nav: The plan\n", "Intro.\n\n## Steps\n\nText."));
  fs.writeFileSync(path.join(d, "board.json"), JSON.stringify({ ...base, docs: [{ id: "u-a", src: "understanding/a.md" }, { id: "u-b", src: "understanding/b.md" }, { id: "u-c", src: "understanding/c.md" }, { id: "p-a", src: "plan.md" }] }));
  fs.copyFileSync(path.join(dir, "fixtures", "design-notes.md"), path.join(one, "design-notes.md"));
  fs.writeFileSync(path.join(one, "board.json"), JSON.stringify({ ...base, docs: [{ id: "design-notes", src: "design-notes.md" }] }));
  const env = { ...process.env, OPENRIG_BOARDS_ROOT: root };
  for (const b of ["demo/book/plan", "demo/book/one"]) execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", b], { env, stdio: "ignore" });
  const port = 9300 + Math.floor(Math.random() * 500), udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${port}`, "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  const bad = [], ok = (cond, msg) => { if (!cond) bad.push(msg); };
  try {
    const c = await cdp(port);
    await c.send("Page.enable"); await c.send("Runtime.enable");
    const size = async (w, h) => { await c.send("Emulation.setTouchEmulationEnabled", { enabled: w < 700, maxTouchPoints: 5 }); return c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }); };
    const open = async (b, file) => { await c.send("Page.navigate", { url: `file://${path.join(b, file)}?theme=light` }); await sleep(900); };
    const rail = sel => c.ev(`[...document.querySelectorAll(["a", ".bookgroup", ".twist.grow"].map(x => ${JSON.stringify(sel)} + " " + x).join(", "))].filter(e => !e.closest(".railhead")).map(e => e.matches(".bookgroup, .twist.grow") ? "# " + e.textContent.trim() : [e.className, e.getAttribute("aria-current") || "", e.getAttribute("href"), e.textContent.trim()].filter(Boolean).join("|"))`);
    const twists = sel => c.ev(`[...document.querySelectorAll(${JSON.stringify(sel)} + " .twist")].map(b => b.dataset.key + "=" + b.getAttribute("aria-expanded") + (document.getElementById(b.getAttribute("aria-controls")).hidden ? ":hidden" : ":shown"))`);
    const click = sel => c.ev(`(() => { document.querySelector(${JSON.stringify(sel)}).click(); return true; })()`);

    // rail and labels at 1440, on the second document
    await size(1440, 900); await open(d, "doc-u-b.html");
    ok(await c.ev(`document.querySelector("#rail .railhead h2").textContent`) === "Documents", "rail: the rail is not titled Documents");
    const want = [
      "book|./|Board overview",
      "# Understanding",
      "book|doc-u-a.html|Intent and flow",
      "book|page|#doc|Code map",
      "toc|#d-per-requirement|Per requirement",
      "book|doc-u-c.html|Gaps and risks",
      "# Plan",
      "book|doc-p-a.html|The plan",
    ];
    const got = await rail("#rail");
    ok(JSON.stringify(got) === JSON.stringify(want), `rail: got\n    ${got.join("\n    ")}\n  want\n    ${want.join("\n    ")}`);
    ok(await c.ev(`document.querySelector('#rail a[aria-current="page"]').title`) === "Event agent: code map", "labels: the open document's tooltip is not its full title");
    // folding stage groups on a document page: open by default, kept per board
    ok(JSON.stringify(await twists("#rail")) === JSON.stringify(["g:Understanding=true:shown", "g:Plan=true:shown"]), `fold: book groups start ${JSON.stringify(await twists("#rail"))}`);
    await click('#rail .twist[data-key="g:Plan"]'); await open(d, "doc-u-b.html");
    ok(JSON.stringify(await twists("#rail")) === JSON.stringify(["g:Understanding=true:shown", "g:Plan=false:hidden"]), `fold: a folded group is not kept after a reload: ${JSON.stringify(await twists("#rail"))}`);
    // the open document's group opens even when it was folded, and it is one button with its label
    await click('#rail .twist[data-key="g:Understanding"]'); await open(d, "doc-u-b.html");
    ok((await twists("#rail"))[0] === "g:Understanding=true:shown", "fold: the open document's group stays folded");
    ok(await c.ev(`document.querySelector('#rail .twist[data-key="g:Understanding"]').textContent.trim()`) === "Understanding", "fold: a group heading is not one button with its label");
    await c.ev(`localStorage.clear(); true`); await open(d, "doc-u-b.html");
    // headings nest, h3 deeper, on the first document
    await open(d, "doc-u-a.html");
    const toc = await c.ev(`[...document.querySelectorAll("#rail a.toc")].map(a => a.className + "|" + a.textContent.trim())`);
    ok(JSON.stringify(toc) === JSON.stringify(["toc|Actors", "toc sub|Operator", "toc|Flow"]), `rail: headings under the open document are ${JSON.stringify(toc)}`);
    await c.ev(`document.getElementById("d-flow").scrollIntoView({ block: "start", behavior: "instant" }); true`); await sleep(200);
    ok(await c.ev(`document.querySelector("#rail a.book[href='#doc']").getAttribute("aria-current")`) === "page", "rail: the open document lost its mark after scrolling to a heading");
    ok(await c.ev(`document.querySelector("#rail a.toc[aria-current='true']")?.textContent.trim()`) === "Flow", "rail: the heading in view is not marked");
    // pager
    const pager = async () => c.ev(`[...document.querySelectorAll(".docpager a")].map(a => a.className + ":" + a.getAttribute("href"))`);
    ok(JSON.stringify(await pager()) === JSON.stringify(["next:doc-u-b.html"]), `pager: first document shows ${JSON.stringify(await pager())}`);
    await open(d, "doc-u-c.html");
    ok(JSON.stringify(await pager()) === JSON.stringify(["prev:doc-u-b.html", "next:doc-p-a.html"]), `pager: middle document shows ${JSON.stringify(await pager())}`);
    await open(d, "doc-p-a.html");
    ok(JSON.stringify(await pager()) === JSON.stringify(["prev:doc-u-c.html"]), `pager: last document shows ${JSON.stringify(await pager())}`);
    // width
    const w = await c.ev(`(() => { const p = document.getElementById("doc").getBoundingClientRect(), r = document.getElementById("rail").getBoundingClientRect(); return { w: Math.round(p.width), l: Math.round(p.left), rr: Math.round(r.right) }; })()`);
    ok(w.w <= 960 && w.l - w.rr <= 48, `width: the document column is ${w.w}px wide at x=${w.l} (rail ends at ${w.rr})`);
    // wide: on a big screen an open Changes sheet and chat take their room beside the column, not out of it
    await size(2220, 1250);
    const both = async file => { await open(d, file); await c.ev(`document.getElementById("annot").click(); document.body.classList.add("chatting"); true`); await sleep(300); };
    await both("doc-u-b.html");
    const wd = await c.ev(`({ side: document.body.classList.contains("has-side"), w: Math.round(document.getElementById("doc").getBoundingClientRect().width) })`);
    ok(wd.side && wd.w >= 900, `wide: with the sheet${wd.side ? "" : " (not open)"} and chat open the document is ${wd.w}px wide, want about 960`);
    await both("index.html");
    const wi = await c.ev(`({ side: document.body.classList.contains("has-side"), w: Math.round(Math.max(...[...document.querySelectorAll("#page > .card")].map(e => e.getBoundingClientRect().width))) })`);
    ok(wi.side && wi.w >= 1100, `wide: with the sheet and chat open the board's cards are ${wi.w}px wide, want about 1272`);
    // index tree: Documents folds open to its groups and pages, Missions to missions and slices
    await open(d, "index.html");
    ok(await c.ev(`new Set([...document.querySelectorAll("[id]")].map(e => e.id)).size === document.querySelectorAll("[id]").length`), "tree: an id is used twice");
    const t0 = await twists("#rail");
    const st = (list, k) => list.find(x => x.startsWith(`${k}=`));
    ok(st(t0, "documents") === "documents=false:hidden" && st(t0, "missions") === "missions=true:shown" && t0.filter(x => x.startsWith("m:")).every(x => /=false:hidden$/.test(x)) && t0.filter(x => x.startsWith("g:")).every(x => /=true:shown$/.test(x)), `tree: starts ${JSON.stringify(t0)}`);
    await click('#rail .twist[data-key="documents"]');
    const kids = await c.ev(`[...document.querySelector('#rail .twist[data-key="documents"]').closest(".tnode").nextElementSibling.querySelectorAll("a, .twist.grow")].map(e => e.matches(".twist") ? "# " + e.textContent.trim() : e.getAttribute("href") + "|" + e.textContent.trim())`);
    ok(JSON.stringify(kids) === JSON.stringify(["# Understanding", "doc-u-a.html|Intent and flow", "doc-u-b.html|Code map", "doc-u-c.html|Gaps and risks", "# Plan", "doc-p-a.html|The plan"]), `tree: Documents opens to ${JSON.stringify(kids)}`);
    const mk = (await twists("#rail")).find(x => x.startsWith("m:")).split("=")[0];
    await click(`#rail .twist[data-key="${mk}"]`);
    const leaf = await c.ev(`document.querySelector('#rail .twist[data-key="${mk}"]').closest(".tnode").nextElementSibling.querySelector("a.leaf").getAttribute("href")`);
    await c.ev(`document.querySelector('#rail a.leaf[href="${leaf}"]').click(); true`); await sleep(400);
    ok(await c.ev(`(() => { const el = document.getElementById(${JSON.stringify(leaf.slice(1))}); return !!el && !!el.offsetParent && el.closest("details.mission").open; })()`), `tree: the slice link ${leaf} does not open its mission and show the slice`);
    ok(await c.ev(`!document.querySelector("#rail a.leaf[aria-current]")`), "tree: a page link is marked current by the scroll spy");
    // a second click on the same slice link reopens its mission after it was closed
    await c.ev(`document.getElementById(${JSON.stringify(leaf.slice(1))}).closest("details.mission").open = false; document.querySelector('#rail a.leaf[href="${leaf}"]').click(); true`); await sleep(300);
    ok(await c.ev(`document.getElementById(${JSON.stringify(leaf.slice(1))}).closest("details.mission").open`), "tree: a second click on the same slice link does not reopen its mission");
    // depth steps right: Missions < a mission < its slice; counts line up on rows with and without a fold control
    const lefts = await c.ev(`(() => { const x = e => Math.round(e.querySelector("span").getBoundingClientRect().left); const t = document.querySelector('#rail .twist[data-key="${mk}"]').closest(".tnode"); return [x(document.querySelector('#rail a[href="#missions"]')), x(t.querySelector("a")), x(t.nextElementSibling.querySelector("a.leaf"))]; })()`);
    ok(lefts[0] < lefts[1] && lefts[1] < lefts[2], `tree: indent does not step right at each depth: ${lefts.join(" / ")}`);
    const rights = await c.ev(`[...document.querySelectorAll("#rail > a .n, #rail > .tnode > a .n")].map(n => Math.round(n.getBoundingClientRect().right))`);
    ok(rights.length > 2 && new Set(rights).size === 1, `tree: counts do not line up: ${rights.join(",")}`);
    ok(await c.ev(`[...document.querySelectorAll("#rail .twist:not(.grow)")].every(b => / contents$/.test(b.getAttribute("aria-label")))`), "tree: a fold control is not labelled '<name> contents'");
    // one fold applies to the rail and the phone menu alike
    ok(await c.ev(`[...document.querySelectorAll('.twist[data-key="${mk}"]')].every(b => b.getAttribute("aria-expanded") === "true")`), "tree: the phone menu did not follow a fold in the rail");
    await open(d, "index.html");
    const t1 = await twists("#rail");
    ok(st(t1, "documents") === "documents=true:shown" && st(t1, mk) === `${mk}=true:shown`, `tree: open branches not kept after a reload: ${JSON.stringify(t1)}`);
    await c.ev(`document.querySelector('#rail .twist[data-key="documents"]').focus(); true`);
    for (const type of ["rawKeyDown", "char", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, ...(type === "char" ? { text: "\r" } : {}) });
    await sleep(100);
    ok(st(await twists("#rail"), "documents") === "documents=false:hidden", "tree: Enter on a fold control does not fold it");
    // phone
    await size(390, 844); await open(d, "doc-u-b.html");
    await open(d, "index.html");
    ok(await c.ev(`(() => { document.getElementById("menubtn").click(); document.querySelector('#menu .twist[data-key="documents"]').getAttribute("aria-expanded") === "true" || document.querySelector('#menu .twist[data-key="documents"]').click(); return [...document.querySelectorAll("#menu a.leaf, #menu .twist")].filter(e => e.offsetParent).every(e => e.getBoundingClientRect().height >= 44); })()`), "phone: a page link or fold control in the menu is under 44px");
    await open(d, "doc-u-b.html");
    const phone = await rail("#menu");
    ok(JSON.stringify(phone) === JSON.stringify(want), `phone: the menu does not hold the book: ${JSON.stringify(phone)}`);
    // single
    await size(1440, 900); await open(one, "doc-design-notes.html");
    ok(await c.ev(`document.querySelector("#rail .railhead h2").textContent`) === "On this page", "single: a one-document board lost On this page");
    ok(await c.ev(`!document.querySelector(".docpager")`), "single: a one-document board shows a pager");
    ok(!c.errors.length, `page errors: ${c.errors.join(" | ")}`);
    c.close();
    // check
    fs.writeFileSync(path.join(d, "understanding", "a.html"), "<p>hand-made</p>");
    fs.writeFileSync(path.join(d, "export-u-a.html"), "<p>export</p>");
    const out = spawnSync(process.execPath, [path.join(dir, "board.cjs"), "check", "demo/book/plan"], { env, encoding: "utf8" }).stdout;
    ok(/1 HTML file in the board folder that render did not write \(understanding\/a\.html\)/.test(out), `check: no stray-HTML finding for understanding/a.html:\n${out}`);
    ok(!/export-u-a\.html/.test(out), "check: an export file was reported as stray");
  } catch (e) { bad.push(String(e && e.stack || e)); }
  finally { chrome.kill(); await sleep(300); for (const p of [udir, root]) try { fs.rmSync(p, { recursive: true, force: true }); } catch { /* Chrome may still be writing its profile */ } }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("book: everything holds");
})().catch(e => { console.error(e.message); process.exit(2); });
