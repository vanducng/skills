#!/usr/bin/env node
// Resizable note box check in headless Chrome, on fixtures/long.json:
//
//   node tests/note-resize.check.cjs
//
//   grip      from 1024 the note box has a top-left resize grip (a separator); below 1024 it has none
//   drag      at 1440 a drag up and left widens and heightens the box, the textarea fills it, and the size is stored
//   clamp     a drag past the screen stops at the widest and tallest the window allows
//   keys      Left/Up grow 16, Shift 64, Right/Down shrink; Enter resets to the default and clears the stored size
//   reload    a stored size is applied to the box after a reload
//   centred   from 1024 to 1279 the centred box widens under a drag too
//   phone     at 390 a stored size changes nothing: the box still fills the screen
// Exit 0 when everything holds, 1 with the failures. Chrome: $CHROME, else the macOS app path, else `google-chrome`.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");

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

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-note-")), d = path.join(root, "demo", "audit", "long");
  fs.mkdirSync(d, { recursive: true });
  fs.copyFileSync(path.join(dir, "fixtures", "long.json"), path.join(d, "board.json"));
  execFileSync(process.execPath, [path.join(dir, "board.cjs"), "render", "demo/audit/long"], { env: { ...process.env, OPENRIG_BOARDS_ROOT: root }, stdio: "ignore" });
  const url = `file://${path.join(d, "index.html")}?now=2026-11-09T05:00:00Z&theme=light&annotate=1`;
  const port = 9800 + Math.floor(Math.random() * 500), udir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${udir}`, `--remote-debugging-port=${port}`, "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  const bad = [], ok = (cond, msg) => { if (!cond) bad.push(msg); };
  try {
    const c = await cdp(port);
    await c.send("Page.enable"); await c.send("Runtime.enable");
    const size = (w, h) => c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    const load = async fresh => {
      await c.send("Page.navigate", { url }); await sleep(500);
      if (fresh) { await c.ev("localStorage.clear(); sessionStorage.clear(); true"); await c.send("Page.navigate", { url }); }
      await sleep(800);
    };
    const mouse = (type, x, y) => c.send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
    const open = async () => {
      const r = await c.ev(`(() => { const e = document.querySelector(".srow"); e.scrollIntoView({ block: "center", behavior: "instant" }); const b = e.getBoundingClientRect(); return { x: Math.round(b.left + Math.min(b.width / 2, 120)), y: Math.round(b.top + Math.min(b.height / 2, 16)) }; })()`);
      await mouse("mousePressed", r.x, r.y); await mouse("mouseReleased", r.x, r.y); await sleep(300);
      return c.ev(`document.getElementById("composer").classList.contains("on")`);
    };
    const box = () => c.ev(`(() => { const b = document.getElementById("composer").getBoundingClientRect(), t = document.getElementById("cmp-text").getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), l: Math.round(b.left), t: Math.round(b.top), th: Math.round(t.height), vw: innerWidth, vh: innerHeight }; })()`);
    const gripAt = () => c.ev(`(() => { const g = document.getElementById("cmpgrip"), s = getComputedStyle(g); if (s.display === "none") return null; const r = g.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const drag = async (dx, dy) => {
      const g = await gripAt(); if (!g) return false;
      await mouse("mousePressed", g.x, g.y); await mouse("mouseMoved", g.x + dx / 2, g.y + dy / 2); await mouse("mouseMoved", g.x + dx, g.y + dy); await mouse("mouseReleased", g.x + dx, g.y + dy); await sleep(150);
      return true;
    };
    const key = async (k, shift) => {
      const code = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13 }[k];
      for (const type of ["rawKeyDown", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0 });
      await sleep(60);
    };
    const stored = () => c.ev(`[localStorage.getItem("tb-note-w"), localStorage.getItem("tb-note-h")]`);

    // grip and drag at 1440
    await size(1440, 900); await load(true);
    ok(await open(), "drag: a click on a slice row with Annotate on did not open the note box");
    ok(await c.ev(`document.getElementById("cmpgrip")?.getAttribute("role")`) === "separator", "grip: no separator on the note box");
    const kindsFit = () => c.ev(`(() => { document.querySelector('#cmp-kind [data-k="chat"]').hidden = false; const seg = document.getElementById("cmp-kind").getBoundingClientRect(); const bs = [...document.querySelectorAll("#cmp-kind button")].filter(b => !b.hidden); const rs = bs.map(b => b.getBoundingClientRect()); const pressed = document.querySelector('#cmp-kind [aria-pressed="true"]'); return { fit: bs.every((b, i) => rs[i].left >= seg.left - 0.5 && rs[i].right <= seg.right + 0.5 && b.scrollWidth <= b.clientWidth + 1), rows: new Set(rs.map(r => Math.round(r.top))).size, n: bs.length, filled: getComputedStyle(pressed).backgroundColor === getComputedStyle(document.documentElement).getPropertyValue("--tb-accent").trim().replace(/^#(..)(..)(..)$/, (_, r, g, b2) => \`rgb(\${parseInt(r, 16)}, \${parseInt(g, 16)}, \${parseInt(b2, 16)})\`) }; })()`);
    const kf = await kindsFit();
    ok(kf.n === 5 && kf.fit && kf.rows === 1, `kinds: ${kf.n} kind buttons, ${kf.rows} row(s), ${kf.fit ? "all" : "not all"} inside the row at the default width`);
    ok(kf.filled, "kinds: the selected kind is not filled with the accent color");
    const b0 = await box();
    ok(b0.w === 340, `grip: default width ${b0.w}, want 340`);
    ok(await drag(-200, -150), "grip: hidden at 1440");
    const b1 = await box();
    ok(Math.abs(b1.w - (b0.w + 200)) <= 2, `drag: width ${b1.w} after a 200px drag left, want ${b0.w + 200}`);
    ok(Math.abs(b1.h - (b0.h + 150)) <= 2, `drag: height ${b1.h} after a 150px drag up, want ${b0.h + 150}`);
    ok(b1.th >= b0.th + 140, `drag: the textarea stayed ${b1.th}px tall (was ${b0.th}) instead of filling the box`);
    ok(b1.l + b1.w <= b1.vw && b1.t >= 0 && b1.t + b1.h <= b1.vh, `drag: the box left the window (${JSON.stringify(b1)})`);
    const [sw, sh] = await stored();
    ok(sw === String(b1.w) && sh === String(b1.h), `drag: stored ${sw}x${sh}, want ${b1.w}x${b1.h}`);
    ok(await c.ev(`(() => { const s = document.getElementById("cmp-kind"); return s.scrollWidth <= s.clientWidth + 1; })()`), "drag: the kind buttons are still cut off in the wider box");
    // clamp
    await drag(-3000, -3000);
    const b2 = await box(), max = await c.ev(`({ w: Math.min(960, innerWidth - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb-rail-w")) || 232) - 48), h: innerHeight - document.querySelector(".bar").offsetHeight - 32 })`);
    ok(b2.w === max.w && b2.h === max.h, `clamp: ${b2.w}x${b2.h} after a huge drag, want ${max.w}x${max.h}`);
    ok(b2.t >= 0 && b2.l >= 0, `clamp: the box left the window at ${b2.l},${b2.t}`);
    await drag(3000, 3000);
    const b3 = await box();
    ok(b3.w === 300 && b3.h === 220, `clamp: ${b3.w}x${b3.h} after a drag past the corner, want the minimum 300x220`);
    // keys
    await c.ev(`document.getElementById("cmpgrip").focus(); true`);
    const steps = [["ArrowLeft", 0, 316, 220], ["ArrowLeft", 1, 380, 220], ["ArrowUp", 0, 380, 236], ["ArrowRight", 0, 364, 236], ["ArrowDown", 0, 364, 220]];
    for (const [k, s, w, h] of steps) { await key(k, s); const b = await box(); ok(b.w === w && b.h === h, `keys: ${s ? "Shift+" : ""}${k} gives ${b.w}x${b.h}, want ${w}x${h}`); }
    await key("Enter"); const b4 = await box();
    ok(b4.w === b0.w && b4.h === b0.h, `keys: Enter gives ${b4.w}x${b4.h}, want the default ${b0.w}x${b0.h}`);
    ok(JSON.stringify(await stored()) === "[null,null]", "keys: Enter did not clear the stored size");
    // edit an added note in place, and close the composer if it is removed while open
    await c.ev(`(() => { document.querySelector('#cmp-kind [data-k="comment"]').click(); const t = document.getElementById("cmp-text"); t.value = "first draft"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("cmpsave").click(); return true; })()`); await sleep(200);
    const id0 = await c.ev(`JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k))))[0]?.id`);
    await c.ev(`document.querySelector("#notelist .nrow .ed").click(); true`); await sleep(200);
    const ed0 = await c.ev(`({ h: document.getElementById("cmp-h").textContent, btn: document.getElementById("cmpsave").textContent, kind: document.querySelector('#cmp-kind [aria-pressed="true"]').dataset.k, text: document.getElementById("cmp-text").value, mark: !!document.querySelector("#notelist .nrow.editing") })`);
    ok(ed0.h === "Edit note" && ed0.btn === "Save" && ed0.kind === "comment" && ed0.text === "first draft" && ed0.mark, `edit: bad composer state ${JSON.stringify(ed0)}`);
    await c.ev(`(() => { document.querySelector('#cmp-kind [data-k="question"]').click(); const t = document.getElementById("cmp-text"); t.value = "revised wording"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("cmpsave").click(); return true; })()`); await sleep(200);
    const ed1 = await c.ev(`(() => { const ns = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^board-notes:[^:]*$/.test(k)))); return { n: ns.length, id: ns[0]?.id, kind: ns[0]?.kind, text: ns[0]?.text, row: document.querySelector("#notelist .nrow")?.textContent || "" }; })()`);
    ok(ed1.n === 1 && ed1.id === id0 && ed1.kind === "question" && ed1.text === "revised wording" && ed1.row.includes("revised wording"), `edit: did not update in place (${JSON.stringify(ed1)})`);
    await c.ev(`document.querySelector("#notelist .nrow .ed").click(); true`); await sleep(150);
    await c.ev(`document.querySelector("#notelist .nrow .rm").click(); true`); await sleep(150);
    ok(await c.ev(`!document.getElementById("composer").classList.contains("on") && !document.querySelector("#notelist .nrow")`), "edit: removing the edited note did not close the composer");
    // reload
    await c.ev(`localStorage.setItem("tb-note-w", "520"); localStorage.setItem("tb-note-h", "360"); true`); await load(false); await open();
    const b5 = await box(); ok(b5.w === 520 && b5.h === 360, `reload: ${b5.w}x${b5.h}, want the stored 520x360`);
    // centred
    await c.ev(`localStorage.clear(); true`); await size(1100, 800); await load(false); await open();
    const c0 = await box(); ok(await drag(-60, -80), "centred: no grip at 1100");
    const c1 = await box();
    ok(c1.w > c0.w + 60 && c1.h >= c0.h + 70, `centred: ${c0.w}x${c0.h} became ${c1.w}x${c1.h} after a drag up and left`);
    // phone
    await c.ev(`localStorage.setItem("tb-note-w", "520"); localStorage.setItem("tb-note-h", "360"); true`); await size(390, 844); await load(false); await open();
    const p0 = await box();
    ok(await gripAt() === null, "phone: the grip shows at 390");
    ok(p0.w === 390, `phone: the box is ${p0.w}px wide, want the full 390`);
    const kp = await kindsFit(); ok(kp.n === 5 && kp.fit && kp.rows === 1, `phone: kind buttons failed at 390 (${JSON.stringify(kp)})`);
    await c.ev(`(() => { const t = document.getElementById("cmp-text"); t.value = "mobile draft"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("cmpsave").click(); return true; })()`); await sleep(200);
    await c.ev(`document.getElementById("annot").click(); true`); await sleep(200);
    await c.ev(`document.querySelector("#notelist .nrow .ed").click(); true`); await sleep(200);
    await c.ev(`(() => { const t = document.getElementById("cmp-text"); t.value = "mobile edited"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("cmpsave").click(); return true; })()`); await sleep(200);
    const pm = await c.ev(`({ sheet: document.getElementById("sheet").classList.contains("on"), comp: document.getElementById("composer").classList.contains("on"), row: document.querySelector("#notelist .nrow")?.textContent || "" })`);
    ok(pm.sheet && !pm.comp && pm.row.includes("mobile edited"), `phone edit: bad state after save (${JSON.stringify(pm)})`);
    ok(!c.errors.length, `page errors: ${c.errors.join(" | ")}`);
    c.close();
  } catch (e) { bad.push(String(e && e.stack || e)); }
  finally { chrome.kill(); await sleep(300); for (const p of [udir, root]) try { fs.rmSync(p, { recursive: true, force: true }); } catch { /* Chrome may still be writing its profile */ } }
  if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
  console.log("note-resize: everything holds");
})().catch(e => { console.error(e.message); process.exit(2); });
