#!/usr/bin/env node
// Board server: static files for every board, plus per-board feedback and live events.
//   GET  /<org>/<project>/<slug>/            the board (index.html) and any page beside it
//   POST /<org>/<project>/<slug>/feedback    notes from the page -> feedback/inbox/<id>.json (needs a sign-in, below);
//                                            a note on a document block may carry its key and state
//   POST /<org>/<project>/<slug>/chat        one chat message {text, anchor?, quote?} -> the same inbox, kind "chat"
//   GET  /<org>/<project>/<slug>/thread      ?limit=50: notes batches and chat messages, oldest first, each with its
//                                            state and the seat's reply (needs a sign-in; others get 401)
//   GET  /<org>/<project>/<slug>/events      server-sent events: hello, status, reply, reload (status and reply go
//                                            to signed-in browsers only)
// Signed in (may send feedback) by either:
//   the token cookie: open any board URL with ?k=<token> once (board.cjs login prints it); the server sets an HttpOnly,
//   SameSite=Strict cookie. The token lives in <root>/.board-token (mode 600);
//   a tailnet identity: `tailscale serve` adds Tailscale-User-Login to each request (and strips one a client sent);
//   a login listed in <root>/.board-owners (one per line, mode 600) is signed in. No list, or one others can read or
//   write, means token only;
//   a browser on this machine: a same-origin request (Sec-Fetch-Site same-origin or none) to the loopback address
//   itself, not proxied (no X-Forwarded-* or Tailscale-* header).
//   Another site's page can't pass it: its requests say cross-site, and a rebound name fails the Host check.
// Bind is loopback only; publish with `tailscale serve` (serve.sh), never Funnel.
"use strict";
const http = require("node:http");
const zlib = require("node:zlib");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

const root = path.resolve(process.env.OPENRIG_BOARDS_ROOT || path.join(os.homedir(), ".share", "openrig", "boards"));
const port = Number(process.env.OPENRIG_BOARDS_PORT || 47320);
const tokenFile = path.join(root, ".board-token");
const ownersFile = path.join(root, ".board-owners");
fs.mkdirSync(root, { recursive: true });
if (!fs.existsSync(tokenFile)) fs.writeFileSync(tokenFile, crypto.randomBytes(24).toString("hex"), { mode: 0o600 });
const token = fs.readFileSync(tokenFile, "utf8").trim();

const types = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };
const seg = "([a-z0-9][a-z0-9._-]*)";
const boardRoute = new RegExp(`^/${seg}/${seg}/${seg}/(feedback|chat|thread|events)$`);
const kinds = ["comment", "change", "question", "idea", "answer"];
const clients = new Map();
const watched = new Set();

// Read on each check, so adding a login needs no restart.
function owners() {
  try {
    if (fs.statSync(ownersFile).mode & 0o077) return new Set();
    return new Set(fs.readFileSync(ownersFile, "utf8").split("\n").map(l => l.trim().toLowerCase()).filter(l => l && !l.startsWith("#")));
  } catch { return new Set(); }
}
// Tailscale sends a non-ASCII display name as an RFC 2047 word (=?utf-8?q?...?= or =?utf-8?b?...?=).
function headerText(v) {
  const m = /^=\?utf-8\?([qb])\?(.*)\?=$/i.exec(String(v || "").trim());
  if (!m) return String(v || "").trim();
  if (m[1].toLowerCase() === "b") return Buffer.from(m[2], "base64").toString("utf8");
  return Buffer.from(m[2].replace(/_/g, " ").replace(/=([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8");
}
const loopbackHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`]);
function localBrowser(req) {
  const h = req.headers;
  if (!loopbackHosts.has(String(h.host || "").toLowerCase())) return false;
  if (Object.keys(h).some(k => k.startsWith("x-forwarded-") || k.startsWith("tailscale-") || k === "forwarded")) return false;
  if (!["same-origin", "none"].includes(h["sec-fetch-site"])) return false;
  return /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(req.socket.remoteAddress || "");
}
// null when not signed in; who is the display name for a tailnet sign-in.
function signedIn(req) {
  if ((req.headers.cookie || "").split(/;\s*/).includes(`board_k=${token}`)) return {};
  if (localBrowser(req)) return { who: "this machine" };
  const login = String(req.headers["tailscale-user-login"] || "").trim().toLowerCase();
  if (login && owners().has(login)) return { who: headerText(req.headers["tailscale-user-name"]) || login };
  return null;
}
const end = (res, code, body, type = "text/plain; charset=utf-8") => { res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" }); res.end(body); };
// status and reply carry the thread, so only signed-in browsers get them; reload goes to every open page.
const emit = (dir, event, data) => {
  for (const [res, authed] of clients.get(dir) || []) if (authed || event === "reload") res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
};
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return null; } };

// Watch a board once: index.html changes reload open pages; status/ and done/ files become events.
function watch(dir) {
  if (watched.has(dir)) return;
  watched.add(dir);
  for (const sub of ["inbox", "processing", "status", "done"]) fs.mkdirSync(path.join(dir, "feedback", sub), { recursive: true });
  let pending;
  fs.watch(dir, (_e, file) => { if (file === "index.html") { clearTimeout(pending); pending = setTimeout(() => emit(dir, "reload", {}), 400); } });
  for (const [sub, event] of [["status", "status"], ["done", "reply"]]) {
    fs.watch(path.join(dir, "feedback", sub), (_e, file) => {
      if (!file || !file.endsWith(".json")) return;
      const data = readJson(path.join(dir, "feedback", sub, file));
      if (data) emit(dir, event, data);
    });
  }
}

let lastMs = 0;
const notSignedIn = res => end(res, 401, "Not signed in: open the board on its own machine (127.0.0.1), through its tailnet address as a listed owner, or with its login link (board.cjs login).");

// Read a JSON body and queue what build() makes of it as feedback/inbox/<id>.json, status "queued". File names sort in
// send order, and the bridge delivers them in that order.
function enqueue(req, res, dir, board, build) {
  const me = signedIn(req);
  if (!me) return notSignedIn(res);
  if (!/^application\/json\b/.test(req.headers["content-type"] || "")) return end(res, 415, "JSON only");
  let body = "";
  req.on("data", chunk => { body += chunk; if (body.length > 65536) req.destroy(); });
  req.on("end", () => {
    let data;
    try { data = JSON.parse(body); } catch { return end(res, 400, "Bad JSON"); }
    const item = build(data || {}, me);
    if (typeof item === "string") return end(res, 400, item);
    lastMs = Math.max(Date.now(), lastMs + 1); // strictly increasing, so two sends in one millisecond keep their order
    const id = `${new Date(lastMs).toISOString().replace(/[:.]/g, "-")}-${crypto.randomBytes(3).toString("hex")}`;
    watch(dir);
    fs.writeFileSync(path.join(dir, "feedback", "inbox", `${id}.json`), JSON.stringify({ id, board, received_at: new Date().toISOString(), ...item }, null, 2));
    fs.writeFileSync(path.join(dir, "feedback", "status", `${id}.json`), JSON.stringify({ id, state: "queued", at: new Date().toISOString() }));
    end(res, 202, JSON.stringify({ id }), "application/json");
  });
}
const clip = (v, n) => String(v || "").slice(0, n);
// A document block's key (template.html blockKeys; the ordinal form is slice 2's, from a page not reloaded since) and
// where the note sits now (reanchor): kept only whole and in this form, else dropped from the note.
const blockKey = /^doc:[a-z0-9][a-z0-9._-]*\/(?:[A-Za-z0-9._%-]+\/)*(?:h|p|li|row|code|quote|src|q)(?:[1-9][0-9]{0,4})?#[0-9a-f]{8}(?:\.[2-9]|\.[1-9][0-9]{1,3})?$/;
const NOTE_STATES = ["kept", "edited", "moved", "detached"];
// An answer to a question card: the picked choice labels, an "Other" text and whether the pick is the recommendation;
// its note is the text. One with no choice, no Other and no note says nothing and is dropped.
const answerOf = n => ({
  choices: (Array.isArray(n.choices) ? n.choices : []).filter(c => typeof c === "string" && c.trim()).slice(0, 20).map(c => clip(c, 200)),
  other: clip(n.other, 2000),
  recommended: n.recommended === true,
  ...(n.free === true && { free: true }),
});
// who is the signed-in name from the session (signedIn), never from the request body.
function notesItem(data, me) {
  const notes = (Array.isArray(data.notes) ? data.notes : []).slice(0, 50).map(n => ({
    id: clip(n.id, 40), kind: kinds.includes(n.kind) ? n.kind : "comment", anchor: clip(n.anchor, 200), quote: clip(n.quote, 500), text: clip(n.text, 4000),
    ...(typeof n.key === "string" && n.key.length <= 300 && blockKey.test(n.key) && { key: n.key }),
    ...(NOTE_STATES.includes(n.state) && { state: n.state }),
    ...(n.kind === "answer" && answerOf(n)),
  })).filter(n => n.text.trim() || (n.kind === "answer" && (n.choices.length || n.other.trim())));
  if (!notes.length) return "No notes";
  return me && me.who ? { notes, who: me.who } : { notes };
}
function chatItem(data, me) {
  const text = clip(data.text, 8000);
  if (!text.trim()) return "Empty message";
  const item = { kind: "chat", text };
  if (data.anchor) item.anchor = clip(data.anchor, 200);
  if (data.quote) item.quote = clip(data.quote, 500);
  if (me.who) item.who = me.who;
  return item;
}

// The board's thread: every request still in inbox/ or processing/ (the bridge keeps delivered ones there), newest
// `limit`, oldest first, joined with its latest status and reply.
function thread(req, res, dir, url) {
  if (!signedIn(req)) return notSignedIn(res);
  watch(dir);
  const fb = path.join(dir, "feedback"), limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get("limit"), 10) || 50));
  const files = [];
  for (const sub of ["inbox", "processing"]) for (const f of fs.readdirSync(path.join(fb, sub))) if (f.endsWith(".json")) files.push([f, sub]);
  const items = files.sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-limit).flatMap(([f, sub]) => {
    const d = readJson(path.join(fb, sub, f));
    if (!d || !d.id) return [];
    const st = readJson(path.join(fb, "status", f)) || {}, done = readJson(path.join(fb, "done", f));
    const it = { id: d.id, kind: d.kind === "chat" ? "chat" : "notes", at: d.received_at, state: st.state || "queued", state_at: st.at || d.received_at };
    if (it.kind === "chat") Object.assign(it, { text: d.text, anchor: d.anchor, quote: d.quote });
    else it.notes = Array.isArray(d.notes) ? d.notes : [];
    if (done) Object.assign(it, { reply: String(done.reply || ""), reply_at: done.at });
    return [it];
  });
  end(res, 200, JSON.stringify({ items }), "application/json");
}

function events(req, res, dir) {
  watch(dir);
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
  const me = signedIn(req);
  res.write(`event: hello\ndata: ${JSON.stringify(me ? { auth: true, ...me } : { auth: false })}\n\n`);
  if (!clients.has(dir)) clients.set(dir, new Map());
  clients.get(dir).set(res, !!me);
  const beat = setInterval(() => res.write(": beat\n\n"), 25000);
  req.on("close", () => { clearInterval(beat); clients.get(dir).delete(res); });
}

function staticFile(req, res, url, p) {
  if (url.searchParams.get("k") === token) {
    // Set the cookie, then drop the token from the address bar and history.
    res.writeHead(302, { "Set-Cookie": `board_k=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000`, Location: p.endsWith("/") ? "./" : encodeURIComponent(path.basename(p)) });
    return res.end();
  }
  if (p.split("/").some(s => s.startsWith(".")) || p.includes("/feedback/")) return end(res, 404, "Not found");
  let file = path.join(root, p);
  if (file !== root && !file.startsWith(root + path.sep)) return end(res, 403, "Forbidden");
  let stat;
  try { stat = fs.statSync(file); } catch { return end(res, 404, "Not found"); }
  if (stat.isDirectory()) {
    if (!p.endsWith("/")) { res.writeHead(301, { Location: `${encodeURIComponent(path.basename(p))}/${url.search}` }); return res.end(); }
    file = path.join(file, "index.html");
    try { stat = fs.statSync(file); } catch { return end(res, 404, "Not found"); } // the page's own mtime makes the ETag, never its folder's
  }
  // A page is ~4x smaller gzipped, which matters on a phone over the tailnet; an unchanged file answers 304.
  const tag = `"${stat.mtimeMs.toString(36)}-${stat.size.toString(36)}"`, type = types[path.extname(file)] || "application/octet-stream";
  const headers = { "Content-Type": type, "Cache-Control": "no-cache", ETag: tag, Vary: "Accept-Encoding" };
  if (req.headers["if-none-match"] === tag) { res.writeHead(304, headers); return res.end(); }
  const zip = /^(text\/|application\/(json|javascript)|image\/svg)/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  res.writeHead(200, zip ? { ...headers, "Content-Encoding": "gzip" } : headers);
  if (req.method === "HEAD") return res.end();
  const body = fs.createReadStream(file).on("error", () => res.destroy());
  (zip ? body.pipe(zlib.createGzip()) : body).pipe(res);
}

http.createServer((req, res) => {
  let url, pathname;
  try { url = new URL(req.url, "http://board.local"); pathname = decodeURIComponent(url.pathname); } catch { return end(res, 400, "Bad request"); }
  const m = pathname.match(boardRoute);
  if (!m) return req.method === "GET" || req.method === "HEAD" ? staticFile(req, res, url, pathname) : end(res, 405, "Method not allowed");
  const dir = path.join(root, m[1], m[2], m[3]);
  if (!fs.existsSync(path.join(dir, "board.json"))) return end(res, 404, "No such board");
  if (m[4] === "events" && req.method === "GET") return events(req, res, dir);
  const board = `${m[1]}/${m[2]}/${m[3]}`;
  if (m[4] === "feedback" && req.method === "POST") return enqueue(req, res, dir, board, notesItem);
  if (m[4] === "chat" && req.method === "POST") return enqueue(req, res, dir, board, chatItem);
  if (m[4] === "thread" && req.method === "GET") return thread(req, res, dir, url);
  return end(res, 405, "Method not allowed");
}).listen(port, "127.0.0.1", () => console.log(`board server: http://127.0.0.1:${port}/ serving ${root}`));
