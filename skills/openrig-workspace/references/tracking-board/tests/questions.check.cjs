#!/usr/bin/env node
// Question cards, in headless Chrome against a real server.cjs on a scratch root: the fixture board with
// fixtures/questions.md and fixtures/questions-plannotator.md as documents, rendered with pandoc.
//
//   node tests/questions.check.cjs [--out <dir>] [--shots]
//
// Desktop (1440x900):
// - The index lists every open question under "Waiting on you", each a link to its card. The document page says how
//   many are open; a settled card shows who answered and when, and has no buttons.
// - Picking the recommended choice on one card, and both recommended choices plus Other and a note on the pick-any
//   card (so not exactly the recommendation), lists two answers in Changes. They survive a reload, and Send writes one
//   feedback file with kind answer, the card keys, the choices, recommended and the signed-in name.
// - After Send the card says it was sent. Once the document checks the choice and is rendered again, the card is
//   settled and the index has one question fewer.
// Phone (390x844), Annotate on: a tap on a choice picks it and opens no note box.
// Open decisions (index, Annotate off): each one with status decide has OK and Reply, also on the ask that links to it.
// OK adds one answer note (the recommendation, recommended true) and marks every OK of that decision; a second tap
// removes it, a third adds it back. Reply opens the note box on the decision row. Send writes both notes, the answer
// with no key. At 390 the buttons are at least 44px tall and the page does not scroll sideways.
// Exit 0 when everything holds, 1 with the failures. --shots writes PNGs to --out.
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
const KEY = /^doc:questions\/d-retry-budget\/q#[0-9a-f]{8}$/;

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

async function shot(c, file, sel) {
  if (!shots) return;
  const clip = sel && await c.ev(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: Math.max(0, r.left - 16), y: Math.max(0, r.top + scrollY - 16), width: Math.min(innerWidth, r.width + 32), height: r.height + 32, scale: 1 }; })()`);
  fs.writeFileSync(file, Buffer.from((await c.send("Page.captureScreenshot", { format: "png", ...(clip && { clip, captureBeyondViewport: true }) })).data, "base64"));
}

const card = n => `document.querySelectorAll("#doc .qcard")[${n}]`;
// A real click on a choice of card n, found by its label.
async function pick(c, n, label) {
  const p = await c.ev(`(() => { const b = [...${card(n)}.querySelectorAll(".qpick")].find(b => b.querySelector(".qlabel").textContent === ${JSON.stringify(label)});
    b.scrollIntoView({ block: "center", behavior: "instant" }); const r = b.getBoundingClientRect(); return { x: r.left + 24, y: r.top + r.height / 2 }; })()`);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(150);
}
async function type(c, n, sel, text) {
  await c.ev(`(() => { const f = ${card(n)}.querySelector(${JSON.stringify(sel)}); f.scrollIntoView({ block: "center", behavior: "instant" }); f.focus(); return true; })()`);
  await c.send("Input.insertText", { text }); await sleep(400);
}
const pressed = (c, n) => c.ev(`[...${card(n)}.querySelectorAll('.qpick[aria-pressed="true"] .qlabel')].map(x => x.textContent)`);
const status = (c, n) => c.ev(`${card(n)}.querySelector(".qstat").textContent`);
const waiting = c => c.ev(`[...document.querySelectorAll("#needs .waitq li a")].map(a => ({ text: a.textContent, href: a.getAttribute("href") }))`);

async function desktop(c, base, board, env) {
  const bad = [], { send, ev } = c, inbox = path.join(board, "feedback", "inbox");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/?theme=light` }); await sleep(1200);
  const listed = await waiting(c);
  if (listed.length !== 7) bad.push(`index: Waiting on you lists ${listed.length} open questions, want 7`);
  const first = listed.find(l => l.text === "Which retry budget should the sync worker use?");
  if (!first || first.href !== "doc-questions.html#d-q-which-retry-budget-should-the-sync-worker-use") bad.push(`index: the first question links to ${first && first.href}`);
  if (listed.some(l => /rollout start/.test(l.text))) bad.push("index: the settled question is listed as open");
  await ev(`document.getElementById("needs").scrollIntoView({ block: "start", behavior: "instant" }); true`);
  await shot(c, path.join(out, "questions-index-1440.png"), "#needs");

  await send("Page.navigate", { url: `${base}/doc-questions.html?theme=light` }); await sleep(1200);
  const crumb = await ev(`document.querySelector(".doccrumb a[href^='#']") && document.querySelector(".doccrumb a[href^='#']").textContent`);
  if (crumb !== "3 open questions") bad.push(`doc: the bar says "${crumb}", want "3 open questions"`);
  const shape = await ev(`[...document.querySelectorAll("#doc .qcard")].map(el => ({ kind: el.dataset.kind, open: el.dataset.open, key: el.dataset.akey, picks: el.querySelectorAll(".qpick").length, rec: [...el.querySelectorAll("[data-rec] .qlabel")].map(x => x.textContent), act: !!el.querySelector(".qact"), who: (el.querySelector(".qwho") || {}).textContent || "" }))`);
  const want = [["single", "1", 3, ["Shared per partner"]], ["multi", "1", 3, ["Queue depth over 1,000", "Retry budget spent"]], ["text", "1", 0, []], ["single", "0", 0, ["Week 2"]]];
  want.forEach(([kind, open, picks, rec], i) => {
    const s = shape[i];
    if (!s || s.kind !== kind || s.open !== open || s.picks !== picks || JSON.stringify(s.rec) !== JSON.stringify(rec) || s.act !== (open === "1")) bad.push(`doc: card ${i + 1} is ${JSON.stringify(s)}`);
  });
  if (!KEY.test((shape[0] || {}).key || "")) bad.push(`doc: card 1 has key ${shape[0] && shape[0].key}`);
  if (shape[3] && shape[3].who.trim() !== "Answered by reviewer@example.com, 2026-12-16") bad.push(`doc: the settled card says "${shape[3].who.trim()}"`);
  if (await ev(`!!document.querySelector("#doc [onclick], #doc .evil, #doc #d-plain")`)) bad.push("doc: the unknown block kept an attribute");
  await ev(`${card(0)}.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -80); true`);
  await shot(c, path.join(out, "questions-doc-1440-open.png"));

  await pick(c, 0, "Shared per partner");
  await pick(c, 0, "Fixed per job");
  if (JSON.stringify(await pressed(c, 0)) !== '["Fixed per job"]') bad.push("doc: a second pick on a pick-one card did not replace the first");
  await pick(c, 0, "Shared per partner");
  // Both recommended alerts plus an Other answer: not exactly the recommendation.
  await pick(c, 1, "Queue depth over 1,000"); await pick(c, 1, "Retry budget spent");
  await pick(c, 1, "Partner error rate over 5%"); await pick(c, 1, "Partner error rate over 5%"); // on and off again
  await type(c, 1, ".qother", "Disk nearly full");
  await type(c, 1, ".qnote", "Page only in office hours for now.");
  if (JSON.stringify(await pressed(c, 1)) !== '["Queue depth over 1,000","Retry budget spent"]') bad.push(`doc: the pick-any card has ${JSON.stringify(await pressed(c, 1))} picked`);
  if (!/^Not sent yet/.test(await status(c, 0))) bad.push(`doc: card 1 says "${await status(c, 0)}" before Send`);
  const rows = await ev(`[...document.querySelectorAll("#notelist .nrow")].map(r => r.querySelector(".kind").textContent + ": " + r.textContent)`);
  if (rows.length !== 2 || !rows.every(r => r.startsWith("answer: "))) bad.push(`doc: Changes lists ${JSON.stringify(rows)}`);
  else if (!rows.some(r => r.includes("Answer: Shared per partner (your recommendation)"))) bad.push("doc: the Changes row does not show the recommended pick");
  await ev(`${card(0)}.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -80); true`);
  await shot(c, path.join(out, "questions-doc-1440-answered.png"));
  await send("Page.reload"); await sleep(1200);
  if (JSON.stringify(await pressed(c, 0)) !== '["Shared per partner"]') bad.push("doc: the pick did not survive a reload");
  if (await ev(`${card(1)}.querySelector(".qother").value`) !== "Disk nearly full") bad.push("doc: the Other text did not survive a reload");

  const before = new Set(fs.readdirSync(inbox));
  await ev(`document.getElementById("send").click(); true`);
  let files = [];
  for (let i = 0; i < 50 && !files.length; i++) { await sleep(100); files = fs.readdirSync(inbox).filter(f => f.endsWith(".json") && !before.has(f)); }
  const batch = files[0] && JSON.parse(fs.readFileSync(path.join(inbox, files[0]), "utf8"));
  const [a, m] = batch ? batch.notes : [];
  if (!a || !m) bad.push("send: no feedback file with two answers arrived");
  else {
    if (a.kind !== "answer" || !KEY.test(a.key || "") || JSON.stringify(a.choices) !== '["Shared per partner"]' || a.recommended !== true || a.other !== "") bad.push(`send: the first answer is ${JSON.stringify(a)}`);
    if (m.kind !== "answer" || JSON.stringify(m.choices) !== '["Queue depth over 1,000","Retry budget spent"]' || m.other !== "Disk nearly full" || m.recommended !== false || m.text !== "Page only in office hours for now.") bad.push(`send: the second answer is ${JSON.stringify(m)}`);
    if (a.quote !== "Which retry budget should the sync worker use?") bad.push(`send: the first answer quotes "${a.quote}"`);
    if (batch.who !== "this machine") bad.push(`send: the batch has who ${JSON.stringify(batch.who)}`);
    console.log(`inbox: ${JSON.stringify({ who: batch.who, notes: batch.notes.map(({ kind, key, choices, other, recommended, text }) => ({ kind, key, choices, other, recommended, text })) })}`);
  }
  await sleep(300);
  const st = await status(c, 0);
  if (st !== "Sent: Shared per partner (your recommendation). Waiting for the seat.") bad.push(`send: card 1 then says "${st}"`);
  const keep = async tag => {
    if (JSON.stringify(await pressed(c, 0)) !== '["Shared per partner"]') bad.push(`${tag}: the sent pick on card 1 is cleared`);
    if (JSON.stringify(await pressed(c, 1)) !== '["Queue depth over 1,000","Retry budget spent"]') bad.push(`${tag}: the sent picks on card 2 are cleared`);
    if (await ev(`${card(1)}.querySelector(".qother").value`) !== "Disk nearly full" || await ev(`${card(1)}.querySelector(".qnote").value`) !== "Page only in office hours for now.") bad.push(`${tag}: the sent Other or Note on card 2 is cleared`);
  };
  await keep("send");
  await send("Page.reload"); await sleep(1200); await keep("send, reload");
  // A record sent before the picks were kept has only its text: the card matches its labels in it.
  await ev(`(() => { const k = Object.keys(localStorage).find(x => x.endsWith(":sent")), v = JSON.parse(localStorage.getItem(k)); for (const x of Object.values(v)) { delete x.choices; delete x.other; delete x.note; } localStorage.setItem(k, JSON.stringify(v)); return true; })()`);
  await send("Page.reload"); await sleep(1200);
  if (JSON.stringify(await pressed(c, 0)) !== '["Shared per partner"]') bad.push("send, old record: the sent pick on card 1 is not matched from its text");
  await ev(`${card(0)}.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -80); true`);
  await shot(c, path.join(out, "questions-doc-1440-sent.png"));

  // The seat applies the answer: it checks the choice and adds who and when; the board is rendered again.
  const src = path.join(board, "questions.md"), text = fs.readFileSync(src, "utf8");
  const applied = text.replace("- [ ] Shared per partner", "- [x] Shared per partner").replace("Recommended: Shared per partner\n", "Recommended: Shared per partner\nAnswered: this machine, 2026-12-17\n");
  if (applied === text) return bad.concat("settle: the edit found nothing to change");
  fs.writeFileSync(src, applied);
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env, stdio: "ignore" });
  await send("Page.reload"); await sleep(1200);
  const settled = await ev(`({ open: ${card(0)}.dataset.open, picks: ${card(0)}.querySelectorAll(".qpick").length, who: ${card(0)}.querySelector(".qwho").textContent.trim(), key: ${card(0)}.dataset.akey })`);
  if (settled.open !== "0" || settled.picks !== 0 || settled.who !== "Answered by this machine, 2026-12-17") bad.push(`settle: card 1 is ${JSON.stringify(settled)}`);
  if (a && settled.key !== a.key) bad.push(`settle: the card's key moved from ${a.key} to ${settled.key} when its choices changed`);
  // The settled question's sent record goes; the pick-any question is still open, so its record stays.
  const sentLeft = await ev(`Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith(":sent"))) || "{}"))`);
  if (a && m && JSON.stringify(sentLeft) !== JSON.stringify([m.key])) bad.push(`settle: the sent records are ${JSON.stringify(sentLeft)}, want only ${m.key}`);
  if (!/^Sent: Queue depth over 1,000, Retry budget spent; Other: "Disk nearly full"\. Waiting for the seat\.$/.test(await status(c, 1))) bad.push(`settle: the open pick-any card says "${await status(c, 1)}"`);
  await ev(`${card(0)}.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -80); true`);
  await shot(c, path.join(out, "questions-doc-1440-settled.png"));
  await send("Page.navigate", { url: `${base}/?theme=light` }); await sleep(1200);
  if ((await waiting(c)).length !== 6) bad.push(`settle: the index still lists ${(await waiting(c)).length} open questions, want 6`);
  await ev(`localStorage.clear(); true`);
  console.log(`desktop 1440: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

async function phone(c, base) {
  const bad = [], { send, ev } = c;
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Page.navigate", { url: `${base}/doc-questions-plannotator.html?annotate=1&theme=light` }); await sleep(1200);
  const p = await ev(`(() => { const b = [...${card(1)}.querySelectorAll(".qpick")].find(b => b.querySelector(".qlabel").textContent === "Pinned lists");
    b.scrollIntoView({ block: "center", behavior: "instant" }); const r = b.getBoundingClientRect(); return { x: r.left + 24, y: r.top + r.height / 2 }; })()`);
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
  if (JSON.stringify(await pressed(c, 1)) !== '["Pinned lists"]') bad.push(`phone: a tap on a choice picked ${JSON.stringify(await pressed(c, 1))}`);
  if (await ev(`document.getElementById("composer").classList.contains("on")`)) bad.push("phone: a tap on a choice opened the note box");
  const wide = await ev(`document.documentElement.scrollWidth > innerWidth`);
  if (wide) bad.push("phone: the page scrolls sideways");
  await ev(`${card(1)}.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -70); true`);
  await shot(c, path.join(out, "questions-doc-390.png"));
  await ev(`localStorage.clear(); true`);
  console.log(`phone 390: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

const okOf = (c, id) => c.ev(`[...document.querySelectorAll('[data-dok="${id}"]')].map(b => b.getAttribute("aria-pressed"))`);
async function tap(c, sel, n = 0) {
  const p = await c.ev(`(() => { const b = document.querySelectorAll(${JSON.stringify(sel)})[${n}]; b.scrollIntoView({ block: "center", behavior: "instant" }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
  await sleep(200);
}
async function decisions(c, base, board) {
  const bad = [], { send, ev } = c, inbox = path.join(board, "feedback", "inbox");
  const fixture = JSON.parse(fs.readFileSync(path.join(board, "board.json"), "utf8")).decisions, q1 = fixture.find(d => d.id === "Q1");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/?theme=light` }); await sleep(600);
  await ev(`localStorage.clear(); true`); await send("Page.reload"); await sleep(1200);
  const ids = await ev(`[...document.querySelectorAll("#decisions .drow [data-dok]")].map(b => b.dataset.dok)`);
  const want = fixture.filter(d => d.status === "decide").map(d => d.id);
  if (JSON.stringify(ids) !== JSON.stringify(want)) bad.push(`decisions: OK on ${JSON.stringify(ids)}, want ${JSON.stringify(want)}`);
  if (await ev(`document.querySelectorAll("#decisions .drow [data-dreply]").length`) !== want.length) bad.push("decisions: not every open decision has Reply");
  if (await ev(`document.querySelectorAll(".need [data-dok], .need a[href='#dec-Q1']").length`)) bad.push("decisions: the ask linked to #dec-Q1 shows as a second item next to its decision");
  const split = await ev(`document.querySelector("#needs .wsplit").textContent`);
  if (!/to decide/.test(split)) bad.push(`decisions: the Waiting on you split says "${split}"`);
  if (await ev(`document.querySelectorAll("#decision-log [data-dok], #decision-log [data-dreply]").length`)) bad.push("decisions: an accepted decision has quick buttons");
  const answers = () => ev(`JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k))) || "[]").filter(n => n.kind === "answer")`);
  await tap(c, "#decisions [data-dok='Q1']");
  let a = await answers();
  if (a.length !== 1 || a[0].anchor !== `Decision Q1: ${q1.q}` || JSON.stringify(a[0].choices) !== JSON.stringify([q1.rec]) || a[0].recommended !== true) bad.push(`OK: the notes are ${JSON.stringify(a)}`);
  if (JSON.stringify(await okOf(c, "Q1")) !== '["true"]') bad.push(`OK: the Q1 buttons read ${JSON.stringify(await okOf(c, "Q1"))}`);
  if (await ev(`document.getElementById("composer").classList.contains("on")`)) bad.push("OK: it opened the note box");
  await tap(c, "#decisions [data-dok='Q1']");
  if ((await answers()).length !== 0 || JSON.stringify(await okOf(c, "Q1")) !== '["false"]') bad.push("OK: a second tap did not remove the answer");
  await tap(c, "#decisions [data-dok='Q1']");
  if ((await answers()).length !== 1) bad.push(`OK: a third tap left ${(await answers()).length} answers`);
  await tap(c, "#decisions [data-dreply='Q2']");
  const box = await ev(`({ on: document.getElementById("composer").classList.contains("on"), h: document.getElementById("cmp-anchor").textContent, focused: document.activeElement === document.getElementById("cmp-text") })`);
  if (!box.on || box.h !== "Decisions › Q2" || !box.focused) bad.push(`Reply: the note box is ${JSON.stringify(box)}`);
  await send("Input.insertText", { text: "Shorter, please." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  await ev(`document.getElementById("needs").scrollIntoView({ block: "start", behavior: "instant" }); true`);
  await shot(c, path.join(out, "decisions-quick-1440.png"), "#needs");
  const before = new Set(fs.readdirSync(inbox));
  await ev(`document.getElementById("send").click(); true`);
  let files = [];
  for (let i = 0; i < 50 && !files.length; i++) { await sleep(100); files = fs.readdirSync(inbox).filter(f => f.endsWith(".json") && !before.has(f)); }
  const notes = files[0] ? JSON.parse(fs.readFileSync(path.join(inbox, files[0]), "utf8")).notes : [];
  const ans = notes.filter(n => n.kind === "answer"), com = notes.filter(n => n.kind === "comment");
  if (ans.length !== 1 || ans[0].recommended !== true || JSON.stringify(ans[0].choices) !== JSON.stringify([q1.rec]) || "key" in ans[0] || !ans[0].anchor.startsWith("Decision Q1: ")) bad.push(`send: the answers are ${JSON.stringify(ans)}`);
  if (com.length !== 1 || com[0].anchor !== "Decisions › Q2" || com[0].text !== "Shorter, please.") bad.push(`send: the comments are ${JSON.stringify(com)}`);
  await sleep(300);
  // A sent pick stays pressed, also after a reload, with a line saying it waits for the seat; an older text-only record too.
  const sentQ1 = async tag => {
    if (JSON.stringify(await okOf(c, "Q1")) !== '["true"]') bad.push(`${tag}: the sent OK on Q1 reads ${JSON.stringify(await okOf(c, "Q1"))}`);
    const st = await ev(`(() => { const q = document.querySelector("#decisions [data-dok='Q1']").closest(".dquick"); return { step: q.dataset.step, text: q.querySelector(".dstx").textContent }; })()`);
    if (st.step !== "sent" || !/^Sent\./.test(st.text)) bad.push(`${tag}: the Q1 status is ${JSON.stringify(st)}`);
  };
  await sentQ1("send");
  await send("Page.reload"); await sleep(1200); await sentQ1("send, reload");
  await ev(`(() => { const k = Object.keys(localStorage).find(x => x.endsWith(":sent")), v = JSON.parse(localStorage.getItem(k)); for (const x of Object.values(v)) delete x.choices; localStorage.setItem(k, JSON.stringify(v)); return true; })()`);
  await send("Page.reload"); await sleep(1200); await sentQ1("send, old record");
  // Send while reviewing: with a batch still queued, a new pick goes out from the Annotate bar's Send, and the bar and the
  // Chat button say what is with the seat; it survives a reload because it is read from the thread.
  await ev(`document.querySelector('#seg [data-v="on"]').click(); document.getElementById("sheetclose").click(); true`); await sleep(200);
  await tap(c, "#decisions [data-dreply='Q2']"); await send("Input.insertText", { text: "One more thing." });
  await ev(`document.getElementById("cmpsave").click(); true`); await sleep(300);
  await ev(`document.getElementById("sheetclose").click(); true`); await sleep(150);
  const bar = await ev(`({ send: !document.getElementById("annosend").hidden && document.getElementById("annosend").textContent, enabled: !document.getElementById("send").disabled,
    state: !document.getElementById("annostate").hidden && document.getElementById("annostate").textContent, busy: document.getElementById("chatbtn").classList.contains("busy"), bar: getComputedStyle(document.getElementById("annobar")).display })`);
  if (bar.send !== "Send (1)" || !bar.enabled || bar.bar !== "flex" || !/^\d+ sent · queued$/.test(bar.state || "") || !bar.busy) bad.push(`send while reviewing: ${JSON.stringify(bar)}`);
  const before2 = new Set(fs.readdirSync(inbox));
  await tap(c, "#annosend");
  let more = [];
  for (let i = 0; i < 50 && !more.length; i++) { await sleep(100); more = fs.readdirSync(inbox).filter(f => f.endsWith(".json") && !before2.has(f)); }
  if (more.length !== 1) bad.push("send while reviewing: the Annotate bar's Send did not queue a second batch");
  await sleep(300);
  const after2 = await ev(`({ send: document.getElementById("annosend").hidden, state: document.getElementById("annostate").textContent, chat: document.getElementById("chat").classList.contains("on") })`);
  if (!after2.send || after2.state !== `${parseInt(bar.state, 10) + 1} sent · queued` || after2.chat) bad.push(`send while reviewing, after: ${JSON.stringify(after2)}`);
  await send("Page.reload"); await sleep(1500);
  const kept = await ev(`document.getElementById("annostate").textContent`);
  if (kept !== after2.state) bad.push(`send while reviewing, after a reload: the bar says "${kept}"`);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.reload"); await sleep(1200);
  const small = await ev(`[...document.querySelectorAll(".dquick button")].filter(b => b.getBoundingClientRect().height < 44).length`);
  if (small) bad.push(`phone: ${small} quick buttons are under 44px tall`);
  if (await ev(`document.documentElement.scrollWidth > innerWidth`)) bad.push("phone: the page scrolls sideways");
  await ev(`document.getElementById("needs").scrollIntoView({ block: "start", behavior: "instant" }); true`);
  await shot(c, path.join(out, "decisions-quick-390.png"));
  await ev(`localStorage.clear(); true`);
  console.log(`decisions: ${bad.length ? `${bad.length} failing` : "all hold"}`);
  return bad;
}

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-questions-")), board = path.join(root, "demo", "audit", "sample");
  fs.mkdirSync(board, { recursive: true });
  const data = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
  data.docs = [{ id: "questions", src: "questions.md" }, { id: "questions-plannotator", src: "questions-plannotator.md" }];
  fs.writeFileSync(path.join(board, "board.json"), JSON.stringify(data, null, 2));
  for (const f of ["questions.md", "questions-plannotator.md"]) fs.copyFileSync(path.join(dir, "fixtures", f), path.join(board, f));
  const env = { ...process.env, OPENRIG_BOARDS_ROOT: root };
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/sample"], { env, stdio: "ignore" });
  if (!/class="qcard"/.test(fs.readFileSync(path.join(board, "doc-questions.html"), "utf8"))) { console.error("questions: no card was rendered (is pandoc installed?)"); process.exit(2); }
  const port = 47800 + Math.floor(Math.random() * 400), cport = 9800 + Math.floor(Math.random() * 400);
  const server = spawn(process.execPath, [path.join(dir, "server.cjs")], { env: { PATH: process.env.PATH, OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(ok => server.stdout.once("data", ok));
  const base = `http://127.0.0.1:${port}/demo/audit/sample`; // a browser on the board's own machine: signed in as "this machine"
  const udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${cport}`, "about:blank"], { stdio: "ignore" });
  let bad = [];
  try {
    const c = await cdp(cport);
    await c.send("Page.enable");
    if (shots) fs.mkdirSync(out, { recursive: true });
    bad = bad.concat(await desktop(c, base, board, env));
    bad = bad.concat(await phone(c, base));
    bad = bad.concat(await decisions(c, base, board));
    c.close();
  } finally {
    chrome.kill(); server.kill();
    setTimeout(() => { fs.rmSync(udir, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }, 300);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("questions: everything holds");
})().catch(e => { console.error(e.message); process.exit(2); });
