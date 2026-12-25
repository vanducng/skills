// Board tests: node --test skills/openrig-workspace/references/tracking-board/tests/
// Covers what a browser run cannot pin cheaply: the render contract (one data token, escaping, noscript,
// pre-rendered diagrams, render --all), the page's pure helpers, the design tokens (names, both themes, contrast)
// and the unchanged protocol surface. The page itself is checked by hand in a browser (README, "Checking a change").
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const dir = path.resolve(__dirname, "..");
const board = path.join(dir, "board.cjs");
const templateText = fs.readFileSync(path.join(dir, "template.html"), "utf8");
const { parseIdeas } = require("../ideas.cjs");
const parseIdeasFile = f => parseIdeas(fs.readFileSync(f, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "")).items;
const fixture = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "board.json"), "utf8"));
const { markdown } = require(path.join(dir, "markdown.cjs"));
const tmps = [];
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "tb-test-")); tmps.push(d); return d; };
test.after(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });
const hasPandoc = spawnSync("pandoc", ["--version"]).status === 0;
const needsPandoc = { skip: !hasPandoc && "pandoc is not installed" };
const hasGitleaks = spawnSync("gitleaks", ["version"]).status === 0;
const needsExport = { skip: (!hasPandoc && "pandoc is not installed") || (!hasGitleaks && "gitleaks is not installed") };

test("render: question cards, the open ones listed per document; raw HTML in a card is text, an unknown block loses its attributes", needsPandoc, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tb-q-"));
  const d = put(root, "demo/audit/questions", { ...fixture, docs: [{ id: "questions", src: "questions.md" }] });
  fs.copyFileSync(path.join(dir, "fixtures", "questions.md"), path.join(d, "questions.md"));
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") });
  assert.equal(r.code, 0, r.err);
  const index = fs.readFileSync(path.join(d, "index.html"), "utf8");
  assert.deepEqual(embedded(index).rendered.docs[0].questions, [
    { id: "d-q-which-retry-budget-should-the-sync-worker-use", q: "Which retry budget should the sync worker use?" },
    { id: "d-q-which-alerts-should-page-the-on-call-engineer", q: "Which alerts should page the on-call engineer?" },
    { id: "d-q-what-should-the-release-note-say-to-partners", q: "What should the release note say to partners?" },
  ], "the settled question is not listed");
  assert.match(index, /<noscript id="summary">[\s\S]*Sync worker: open questions<\/a> \(decision-sheet, review, 3 open questions\)/);
  const html = embedded(docPage(d, "questions")).doc.html;
  assert.equal((html.match(/class="qcard"/g) || []).length, 4);
  assert.deepEqual([...html.matchAll(/class="qcard" data-kind="([a-z]+)" data-open="([01])"/g)].map(m => m.slice(1).join(":")), ["single:1", "multi:1", "text:1", "single:0"]);
  assert.match(html, /A &lt;b&gt;shared&lt;\/b&gt; budget/, "raw HTML inside a card is text");
  assert.match(html, /<span class="qchoice" data-rec="1" data-settled="1"><span class="qbox">\u2612<\/span> <span class="qlabel">Week 2<\/span>/);
  assert.match(html, /<div class="qwho">\s*<p>Answered: reviewer@example\.com, 2026-12-16<\/p>/);
  assert.match(html, /<p>This paragraph sat in an unknown block\.<\/p>/);
  assert.doesNotMatch(html, /onclick|evil|data-x|id="d-plain"/, "an unknown block keeps its text, not its id, class or attributes");
  for (const src of ["::: {onclick=x .evil}\nPlain content.\n:::\n", "::: evil\nPlain content.\n:::\n", '::: {#top style="color:red"}\nPlain content.\n:::\n'])
    assert.equal(markdown(src).html, "<p>Plain content.</p>\n", src);
  const dashes = markdown(":::question\nWhich?\n\n- [ ] A \u2014 em\n- [ ] B \u2013 en\n- [ ] C - hyphen\n- [ ] D-E\n:::\n").html;
  assert.deepEqual([...dashes.matchAll(/<span class="qlabel">([^<]*)<\/span>(?:<span class="qdesc"> \u2014 ([^<]*)<\/span>)?/g)].map(m => [m[1], m[2] || ""]),
    [["A", "em"], ["B", "en"], ["C", "hyphen"], ["D-E", ""]], "an em dash, an en dash or a spaced hyphen splits the label from the description");
  const q = markdown(":::question\nPick <img src=x onerror=alert(1)> one\n\n- [ ] A\n- [ ] B\n:::\n");
  assert.equal(q.fallback, undefined, "a card whose text quotes markup still renders: no text goes into an attribute");
  assert.match(q.html, /<p>Pick &lt;img src=x onerror=alert\(1\)&gt; one<\/p>/);
  fs.rmSync(root, { recursive: true, force: true });
});

function run(args, env = {}) {
  const r = spawnSync(process.execPath, [board, ...args], { encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
// A board folder with board.json and the fixture document beside it.
function put(root, slug, data) {
  const d = path.join(root, ...slug.split("/"));
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "board.json"), typeof data === "string" ? data : JSON.stringify(data));
  fs.copyFileSync(path.join(dir, "fixtures", "design-notes.md"), path.join(d, "design-notes.md"));
  return d;
}
// The data block of a rendered page, parsed back.
function embedded(html) {
  const m = /<script id="board" type="application\/json">\n([\s\S]*?)\n<\/script>/.exec(html);
  assert.ok(m, "data block present");
  return JSON.parse(m[1]);
}
// A stand-in for pele: records what it was asked and returns small SVGs.
function fakePele(root, body) {
  const d = path.join(root, "node_modules", "pele");
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "package.json"), JSON.stringify({ name: "pele", main: "index.js" }));
  fs.writeFileSync(path.join(d, "index.js"), body);
  return root;
}

// ---- render contract -------------------------------------------------------------------------------------------

test("template keeps exactly one data token and no network dependency", () => {
  assert.equal(templateText.split("__BOARD_JSON__").length - 1, 1);
  assert.doesNotMatch(templateText, /<script[^>]+\ssrc=/i, "no external script");
  assert.doesNotMatch(templateText, /cdn\.|jsdelivr|unpkg|googleapis/i, "no CDN host");
  assert.doesNotMatch(templateText, /<link[^>]+rel=["']stylesheet/i, "no external stylesheet");
});

test("template keeps the feedback and live-event protocol", () => {
  assert.match(templateText, /fetch\("feedback", \{ method: "POST"/);
  assert.match(templateText, /new EventSource\("events"\)/);
  for (const ev of ["hello", "status", "reply", "reload"]) assert.match(templateText, new RegExp(`addEventListener\\("${ev}"`));
  assert.match(templateText, /r\.status !== 202/);
});

test("render embeds board.json plus rendered diagrams, escapes markup, fills the noscript summary", () => {
  const root = tmp();
  const evil = { ...fixture, title: "Title </script><img src=x onerror=alert(1)> <!-- x", headline: "a & b <b>bold</b>" };
  const d = put(root, "demo/audit/evil", evil);
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") });
  assert.equal(r.code, 0, r.err);
  const html = fs.readFileSync(path.join(d, "index.html"), "utf8");
  assert.equal(html.includes("__BOARD_JSON__"), false);
  const data = embedded(html);
  assert.equal(data.title, evil.title, "text round-trips exactly");
  assert.deepEqual(data.missions, evil.missions);
  assert.deepEqual(data.rendered.diagrams, {}, "no pele: nothing pre-rendered");
  const block = html.slice(html.indexOf('<script id="board"'), html.indexOf("</script>", html.indexOf('<script id="board"')));
  assert.doesNotMatch(block, /<(?!script)/, "no raw < inside the data block");
  const ns = /<noscript id="summary">([\s\S]*?)<\/noscript>/.exec(html)[1];
  assert.match(ns, /Needs you/);
  assert.match(ns, /Approve the retry-budget/);
  assert.doesNotMatch(ns, /<img|<b>bold/, "summary is escaped");
  assert.match(r.err, /pele not installed/);
});

test("render without a fixture-like board still works (init output)", () => {
  const root = tmp();
  const r = run(["init", "demo/audit/new", "--title", "New one"], { OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_URL: "https://x.test/boards" });
  assert.equal(r.code, 0, r.err);
  const html = fs.readFileSync(path.join(root, "demo/audit/new/index.html"), "utf8");
  assert.equal(embedded(html).title, "New one");
  assert.match(html, /<noscript id="summary">[\s\S]*Nothing is waiting on you/);
  assert.equal(run(["init", "demo/audit/new"], { OPENRIG_BOARDS_ROOT: root }).code, 2, "init refuses to overwrite");
});

// ---- documents -------------------------------------------------------------------------------------------------

const docPage = (d, id) => fs.readFileSync(path.join(d, `doc-${id}.html`), "utf8");
// A stand-in for pandoc on an otherwise empty PATH: records its arguments; input with EVIL gets markup a document may
// not carry, FAIL makes it exit 3.
function fakePandoc(root) {
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, "pandoc"), `#!${process.execPath}
const fs = require("fs"), input = fs.readFileSync(0, "utf8");
fs.writeFileSync(${JSON.stringify(path.join(root, "args.json"))}, JSON.stringify(process.argv.slice(2)));
if (input.includes("FAIL")) { process.stderr.write("bad input\\nmore"); process.exit(3); }
process.stdout.write(input.includes("EVIL") ? '<p onclick="x()">y</p>' : '<h2 id="d-x">X</h2><pre><code>a onclick=&quot;b&quot;</code></pre>');
`, { mode: 0o755 });
  return bin;
}

test("render draws each document as doc-<id>.html in the board shell, and the index lists it", needsPandoc, () => {
  const root = tmp();
  const d = put(root, "demo/audit/docs", fixture);
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") });
  assert.equal(r.code, 0, r.err);
  assert.doesNotMatch(r.err, /doc /);
  const entry = { id: "design-notes", title: "Retry budget: design notes", href: "doc-design-notes.html", type: "design", status: "review" };
  assert.deepEqual(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs, [entry]);
  assert.match(fs.readFileSync(path.join(d, "index.html"), "utf8"), /<noscript id="summary">[\s\S]*<h2>Documents<\/h2><ul><li><a href="doc-design-notes\.html">Retry budget: design notes<\/a>/);
  const html = docPage(d, "design-notes"), data = embedded(html);
  assert.deepEqual(Object.keys(data).sort(), ["doc", "org", "project", "rendered", "slug", "title", "updated"], "the page carries the shell's data, not the whole board");
  assert.deepEqual(data.rendered.docs, [entry]);
  assert.equal(data.title, fixture.title);
  assert.equal(data.doc.fallback, undefined);
  assert.match(data.doc.html, /<h1 id="d-retry-budget-design-notes">/);
  assert.match(data.doc.html, /<h2 id="d-context">Context<\/h2>/, "heading ids carry a prefix, so a heading never takes a shell id");
  assert.match(data.doc.html, /<table>[\s\S]*<th>Option<\/th>/);
  assert.match(data.doc.html, /<pre><code>retry_budget:/, "code blocks carry no highlighting markup");
  assert.match(html, /<noscript id="summary"><div class="card plain"><p><a href="\.\/">Sample initiative<\/a><\/p><h1 /, "without JavaScript the document is still there");
  assert.equal(html.replace(/<script id="board"[\s\S]*?<\/script>|<noscript id="summary">[\s\S]*?<\/noscript>/g, ""),
    templateText.replace(/<script id="board"[\s\S]*?<\/script>|<noscript id="summary">[\s\S]*?<\/noscript>/g, ""), "the same template as the index");
});

test("a document's raw HTML, unsafe links and images never become markup", needsPandoc, () => {
  const root = tmp();
  const d = put(root, "demo/audit/evil", { ...fixture, docs: [{ id: "evil", src: "evil.md" }] });
  fs.writeFileSync(path.join(d, "evil.md"), [
    "# Evil", "<script>alert(1)</script>", '<img src=x onerror="alert(1)">', '<div onclick="x()">block</div>', "<style>p{}</style>",
    '<iframe src="https://x.example.test"></iframe>', "inline <b>bold</b> and <a href=\"javascript:x\">a</a>",
    "[js](javascript:alert(1)) [JS](JavaScript:alert(1)) <javascript:alert(2)> [data](data:text/html,x) [vb](vbscript:x) [proto](//evil.example.test/x)",
    "![remote](https://img.example.test/x.png) ![](data:image/png;base64,AA) [ok](https://ok.example.test/) [mail](mailto:a@example.test) [rel](other.md) [top](#evil)",
  ].join("\n\n"));
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") });
  assert.equal(r.code, 0, r.err);
  const { html, fallback } = embedded(docPage(d, "evil")).doc;
  assert.equal(fallback, undefined, r.err);
  for (const [tag, name] of [...html.matchAll(/<\/?([a-z0-9]+)[^>]*>/gi)].map(m => [m[0], m[1].toLowerCase()])) {
    assert.ok(!["script", "img", "iframe", "style", "div", "b"].includes(name), `no <${name}>: ${tag}`);
    assert.doesNotMatch(tag, /\son\w+=/i, tag);
    for (const [, u] of tag.matchAll(/\s(?:href|src)="([^"]*)"/g)) assert.match(u, /^(https?:|mailto:|#|[\w.-]+$)/, `link ${u}`);
  }
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/, "raw HTML is shown as text");
  assert.match(html, /<a href="https:\/\/img\.example\.test\/x\.png">Image: remote<\/a>/, "an image becomes a link: viewing loads nothing");
  for (const ok of ['href="https://ok.example.test/"', 'href="mailto:a@example.test"', 'href="other.md"', 'href="#d-evil"']) assert.ok(html.includes(ok), ok);
  assert.match(html, /js JS javascript:alert\(2\) data vb proto/, "unsafe links keep only their text");
});

test("without pandoc a document shows its source under a notice: render exits 0, check exits 1", () => {
  const root = tmp(), empty = path.join(root, "empty-path");
  fs.mkdirSync(empty);
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: empty };
  const d = put(root, "demo/audit/plain", fixture);
  const r = run(["render", d], env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /doc design-notes: pandoc is not installed; the page shows the Markdown source/);
  const { doc } = embedded(docPage(d, "design-notes"));
  assert.equal(doc.fallback, "missing");
  assert.equal(doc.html, `<pre class="dgsrc">${H.esc(fs.readFileSync(path.join(d, "design-notes.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, ""))}</pre>`, "the source without its header, which the bar shows");
  assert.match(templateText, /Renderer missing: pandoc was not installed/);
  const c = run(["check", d], env);
  assert.equal(c.code, 1, c.out);
  assert.match(c.out, /doc design-notes: pandoc is not installed, so its page would show the Markdown source/);
});

test("pandoc reads gfm with raw HTML off in its sandbox; a failure or refused output falls back to the source", () => {
  const root = tmp(), bin = fakePandoc(root);
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: bin };
  const d = put(root, "demo/audit/fake", { ...fixture, docs: [{ id: "ok", src: "ok.md" }, { id: "evil", src: "evil.md" }, { id: "fail", src: "fail.md" }] });
  for (const n of ["ok", "evil", "fail"]) fs.writeFileSync(path.join(d, `${n}.md`), `---\nid: ${n}\ntype: idea\nstatus: draft\n---\n${n.toUpperCase()}`);
  const r = run(["render", d], env);
  assert.equal(r.code, 0, r.err);
  const args = JSON.parse(fs.readFileSync(path.join(root, "args.json"), "utf8"));
  for (const [i, v] of [["-f", "gfm-raw_html+fenced_divs"], ["--id-prefix=d-"], ["--lua-filter", path.join(dir, "markdown.lua")]]) assert.equal(args[args.indexOf(i) + (v ? 1 : 0)], v ?? i);
  assert.ok(args.includes("--sandbox"));
  assert.match(embedded(docPage(d, "ok")).doc.html, /^<h2 id="d-x">X<\/h2><pre><code>a onclick=&quot;b&quot;/, "escaped text that reads like an attribute is not refused");
  assert.equal(embedded(docPage(d, "evil")).doc.fallback, "failed");
  assert.equal(embedded(docPage(d, "fail")).doc.fallback, "failed");
  assert.match(r.err, /doc evil: pandoc output had markup a document may not carry/);
  assert.match(r.err, /doc fail: pandoc: bad input;/);
  const c = run(["check", d], env);
  assert.equal(c.code, 1, c.out);
  assert.match(c.out, /doc evil: /);
  assert.match(c.out, /doc fail: /);
  assert.doesNotMatch(c.out, /doc ok: /);
});

test("check fails on a missing source, a repeated or bad id, or docs that is not a list; render skips those", () => {
  const root = tmp(), bin = fakePandoc(root);
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: bin };
  const docs = [{ id: "design-notes", src: "design-notes.md" }, { id: "design-notes", src: "design-notes.md" }, { id: "gone", src: "nope.md" }, { id: "Bad Id", src: "design-notes.md" }, { id: "nosrc" }, { id: "folder", src: "." }];
  const d = put(root, "demo/audit/docs", { ...fixture, docs });
  const c = run(["check", d], env);
  assert.equal(c.code, 1, c.out);
  for (const m of ["doc design-notes is listed twice", "doc gone: source not found: nope.md", 'doc id "Bad Id" is not lowercase', "doc nosrc has no src", "doc folder: source not found: ."]) assert.ok(c.out.includes(m), m);
  assert.match(c.out, /check: 5 problem\(s\)/);
  for (const f of ["doc-gone.html", "doc-removed.html"]) fs.writeFileSync(path.join(d, f), "old");
  fs.writeFileSync(path.join(d, "report.html"), "hand-written");
  const r = run(["render", d], env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /doc gone: source not found: nope\.md; not rendered/);
  assert.deepEqual(fs.readdirSync(d).filter(f => f.endsWith(".html")).sort(), ["doc-design-notes.html", "index.html", "report.html"], "stale document pages go, other pages stay");
  assert.deepEqual(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs.map(x => x.id), ["design-notes"]);
  put(root, "demo/audit/notlist", { ...fixture, docs: "design-notes.md" });
  const nl = run(["check", "demo/audit/notlist"], env);
  assert.equal(nl.code, 1);
  assert.match(nl.out, /"docs" is not a list of \{id, src\}/);
});

test("diagrams are drawn at render time: ids prefixed, a top-down variant for LR, unsafe markup refused", () => {
  const root = tmp();
  const pele = fakePele(path.join(root, "pele"), `
    exports.render = src => {
      if (src.includes("EVIL")) return { svg: '<svg><script>alert(1)</script></svg>' };
      if (src.includes("BROKEN")) throw new Error("parse error line 2\\nmore");
      const dir = /^(?:flowchart|graph)\\s+(\\w+)/.exec(src.trim());
      return { svg: '<svg class="pele" viewBox="0 0 10 10"><defs><marker id="ah"/></defs><a href="javascript:x"><path marker-end="url(#ah)"/></a><a href="https://ok.test/"><g>' + (dir ? dir[1] : "seq") + '</g></a></svg>' };
    };`);
  const d = put(root, "demo/audit/dg", {
    ...fixture,
    diagrams: { flow: "flowchart LR\n A-->B", seq: "sequenceDiagram\n A->>B: hi", bad: "BROKEN", evil: "EVIL" },
  });
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: pele });
  assert.equal(r.code, 0, r.err);
  const dg = embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.diagrams;
  assert.match(dg.flow.svg, /<g>LR<\/g>/);
  assert.match(dg.flow.tall, /<g>TB<\/g>/, "LR flowcharts also get a top-down drawing");
  assert.equal(dg.seq.tall, undefined);
  assert.match(dg.flow.svg, /id="d0w-ah"/);
  assert.match(dg.flow.tall, /id="d0t-ah"/);
  assert.match(dg.seq.svg, /id="d1w-ah"/);
  assert.match(dg.flow.svg, /url\(#d0w-ah\)/);
  assert.doesNotMatch(dg.flow.svg, /javascript:/, "script URLs are dropped");
  assert.match(dg.flow.svg, /href="https:\/\/ok\.test\/"/, "safe links stay");
  assert.equal(dg.bad, undefined);
  assert.equal(dg.evil, undefined);
  assert.match(r.err, /bad: parse error line 2/);
  assert.match(r.err, /evil: diagram markup was refused/);
});

test("render --all re-renders every board, skips the token file, reports a bad board and exits 1", () => {
  const root = tmp();
  const a = put(root, "demo/audit/one", fixture), b = put(root, "demo/portal/two", { ...fixture, title: "Two" });
  put(root, "demo/aaa/nokey", { missions: [], decisions: [] }); // a required key missing, first in directory order
  put(root, "demo/portal/bad", "{ not json");
  fs.writeFileSync(path.join(root, ".board-token"), "secret");
  fs.mkdirSync(path.join(root, "demo", "audit", "one", "feedback"), { recursive: true });
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") };
  const r = run(["render", "--all"], env);
  assert.equal(r.code, 1);
  assert.match(r.out, /2 of 4 board\(s\) rendered/, "a bad board does not stop the ones after it");
  assert.match(r.err, /demo\/portal\/bad/);
  assert.match(r.err, /demo\/aaa\/nokey: .*has no "title"/);
  assert.equal(embedded(fs.readFileSync(path.join(a, "index.html"), "utf8")).title, fixture.title);
  assert.equal(embedded(fs.readFileSync(path.join(b, "index.html"), "utf8")).title, "Two");
  const l = run(["list"], env);
  assert.equal(l.code, 1, "list reports the unreadable board instead of hiding it");
  fs.rmSync(path.join(root, "demo", "portal", "bad"), { recursive: true }); fs.rmSync(path.join(root, "demo", "aaa"), { recursive: true });
  const ok = run(["render", "--all"], env);
  assert.equal(ok.code, 0);
  assert.match(ok.out, /2 of 2 board\(s\) rendered/);
  const list = run(["list"], env);
  assert.equal(list.code, 0, list.err);
  assert.equal(list.out.trim().split("\n").length, 2);
});

test("render of one bad board says why and exits 2 without a stack trace", () => {
  const root = tmp();
  const d = put(root, "demo/audit/nokey", { missions: [] });
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root });
  assert.equal(r.code, 2);
  assert.match(r.err, /^board: .*has no "title"/);
  assert.doesNotMatch(r.err, /\n\s+at /);
});

test("render --all on an empty root renders nothing and succeeds", () => {
  const r = run(["render", "--all"], { OPENRIG_BOARDS_ROOT: path.join(tmp(), "missing") });
  assert.equal(r.code, 0);
  assert.match(r.out, /0 of 0/);
});

test("check keeps its diagram lint and roles", () => {
  const root = tmp();
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") };
  put(root, "demo/audit/good", { ...fixture, docs: [] });
  const good = run(["check", "demo/audit/good"], env);
  assert.equal(good.code, 0, good.out);
  assert.match(good.out, /check: ok/);
  put(root, "demo/audit/lint", { ...fixture, diagrams: { flow: "flowchart LR\n A[\"x\"]:::nonsense\n style A fill:#fff" } });
  const bad = run(["check", "demo/audit/lint"], env);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /unknown role nonsense/);
  assert.match(bad.out, /sets colors/);
  put(root, "demo/audit/click", { ...fixture, diagrams: { flow: "flowchart LR\n A-->B\n click A \"https://x.example.test\"" } });
  const click = run(["check", "demo/audit/click"], env);
  assert.equal(click.code, 1);
  assert.match(click.out, /flow: click/);
});

// A chart as the statechart skill writes it (upstream corpus CounterDeadlock, cursor/plugins pstack/skills/statechart,
// MIT), plus phase colors from its view module: groups are color classes, broken states have a classDef.
const STATECHART = `stateDiagram-v2
  state "Legend" as legend {
    lg0: Intake
    lg1: Delivery
    lg2: Breaks NoDeadlock or NotThree
    lg3: Path to the NoDeadlock or NotThree bug
  }
  class lg0 blue
  class lg1 teal
  class lg2 breaks
  class lg3 bugPath
  s0: 0
  s1: 1
  s2: 3
  s3: 2
  [*] --> s0
  s0 --> s1: Inc
  s0 --> s2: Jump
  s1 --> s3: Inc
  s3 --> s2: Inc
  classDef breaks fill:#ffecee,stroke:#e72e3b,stroke-width:2.5px,color:#cd2834
  classDef mayBreak fill:#fff3e6,stroke:#e8730c,stroke-width:2.5px,color:#b85a06
  class s0 blue
  class s0 bugPath
  class s1 bugPath
  class s2 breaks
  class s2 bugPath
  class s3 teal
  class s3 mayBreak
  class s3 repeats`;

test("a statechart passes check: phase colors map to roles, breaks and mayBreak to risk, and it can sit on a slice", () => {
  const root = tmp();
  const env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") };
  const missions = structuredClone(fixture.missions);
  missions[0].slices[0].diagram = "chart";
  put(root, "demo/audit/sc", { ...fixture, missions, docs: [], diagrams: { ...fixture.diagrams, chart: STATECHART } });
  const r = run(["check", "demo/audit/sc"], env);
  assert.equal(r.code, 0, r.out);
  put(root, "demo/audit/sc2", { ...fixture, diagrams: { ...fixture.diagrams, chart: `${STATECHART}\n  classDef extra fill:#000` } });
  const bad = run(["check", "demo/audit/sc2"], env);
  assert.equal(bad.code, 1, "only the statechart's own breaks and mayBreak classDefs are dropped");
  assert.match(bad.out, /chart: sets colors/);
  assert.match(bad.out, /chart: not placed/);
  const ghost = structuredClone(fixture.missions);
  ghost[0].slices[0].diagram = "nope";
  put(root, "demo/audit/sc3", { ...fixture, missions: ghost });
  const missing = run(["check", "demo/audit/sc3"], env);
  assert.equal(missing.code, 1, "a slice naming a missing diagram fails check");
  assert.match(missing.out, new RegExp(`slice ${ghost[0].slices[0].id.replace(".", "\\.")} names unknown diagram nope`));
  const twice = structuredClone(fixture.missions);
  twice[0].slices[0].diagram = "flow";
  put(root, "demo/audit/sc4", { ...fixture, missions: twice });
  const dup = run(["check", "demo/audit/sc4"], env);
  assert.equal(dup.code, 1, "a diagram drawn twice would repeat its SVG ids");
  const sect = fixture.sections.find(x => /data-diagram="flow"/.test(x.html)).id;
  assert.match(dup.out, new RegExp(`diagram flow placed twice: section ${sect} and slice ${twice[0].slices[0].id.replace(".", "\\.")}`));
});

test("render draws a statechart in the role palette: no inline colors reach pele", () => {
  const root = tmp();
  const seen = path.join(root, "seen.txt");
  const pele = fakePele(path.join(root, "pele"), `
    exports.render = src => { require("fs").appendFileSync(${JSON.stringify(seen)}, src + "\\n---\\n"); return { svg: '<svg class="pele"></svg>' }; };`);
  const d = put(root, "demo/audit/sc", { ...fixture, diagrams: { chart: STATECHART, flow: "flowchart LR\n A:::ours-->B" } });
  const r = run(["render", d], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: pele });
  assert.equal(r.code, 0, r.err);
  const src = fs.readFileSync(seen, "utf8").split("\n---\n")[0];
  assert.doesNotMatch(src, /classDef|fill:/);
  for (const line of ["class s0 ours", "class s0 bugPath", "class s2 risk", "class s3 done", "class s3 risk", "class s3 repeats", "class lg0 ours", "class lg2 risk"])
    assert.match(src, new RegExp(`^\\s*${line}$`, "m"), line);
  assert.equal(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).diagrams.chart, STATECHART, "board.json keeps the chart as written");
});

// ---- the page's pure helpers --------------------------------------------------------------------------------------

const helperSrc = /\/\* tb:helpers:start[^\n]*\n([\s\S]*?)\/\* tb:helpers:end \*\//.exec(templateText)[1];
const H = new Function(`${helperSrc}\nreturn { esc, md, safeHref, parseWhen, relTime, prLabel, signoffHtml, pillClass, sliceSig, decSig, diffBoard, snapshot, idOf, orderMissions, STATUSES, blockKeys, textHash, noteAnchor, reanchor, migrateKey, textKeys, reindexNote };`)();

test("esc escapes the five HTML characters", () => {
  assert.equal(H.esc(`<a href="x" onclick='y'>&</a>`), "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  assert.equal(H.esc(null), "");
  assert.equal(H.esc(0), "0");
});

test("safeHref allows http(s), mailto, anchors and relative paths, and nothing else", () => {
  for (const ok of ["https://example.test/a?b=1#c", "http://example.test", "mailto:a@example.test", "#dec-Q1", "#M2.4", "report.html", "../x/y.html", "/boards/a/b/"]) assert.equal(H.safeHref(ok), ok, ok);
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "java\tscript:alert(1)", "data:text/html;base64,AA", "vbscript:x", "file:///etc/passwd", "//evil.test/x", "/\\evil.test", "\u0001javascript:x", "ftp://example.test", "", "   ", null, undefined])
    assert.equal(H.safeHref(bad), "", JSON.stringify(bad));
});

test("parseWhen reads the board's time formats and relTime words them", () => {
  const t = H.parseWhen("2026-11-08 10:30");
  assert.equal(new Date(t).getHours(), 10);
  assert.equal(new Date(t).getMinutes(), 30);
  assert.equal(H.parseWhen("2026-11-08T10:30:00Z"), Date.parse("2026-11-08T10:30:00Z"));
  assert.equal(H.parseWhen("2026-11-08"), new Date(2026, 10, 8).getTime());
  assert.ok(Number.isNaN(H.parseWhen("yesterday")));
  assert.ok(Number.isNaN(H.parseWhen("")));
  const m = 60000, h = 60 * m, d = 24 * h;
  assert.equal(H.relTime(10 * 1000), "just now");
  assert.equal(H.relTime(-5 * m), "just now", "a clock slightly behind never shows the future");
  assert.equal(H.relTime(5 * m), "5 min ago");
  assert.equal(H.relTime(2 * h), "2 h ago");
  assert.equal(H.relTime(30 * h), "yesterday");
  assert.equal(H.relTime(4 * d), "4 days ago");
  assert.equal(H.relTime(21 * d), "3 weeks ago");
  assert.equal(H.relTime(120 * d), "4 months ago");
});

test("prLabel names the pull request number and falls back to PR", () => {
  assert.equal(H.prLabel("https://git.example.test/o/r/pull/101"), "PR #101");
  assert.equal(H.prLabel("https://git.example.test/o/r/merge_requests/7/"), "PR #7");
  assert.equal(H.prLabel("owner/repo#55"), "PR #55");
  assert.equal(H.prLabel("https://example.test/anything"), "PR");
  assert.equal(H.prLabel(undefined), "PR");
});

test("a slice's sign-off links (a question sheet, a mockup) render as safe links under one label", () => {
  assert.equal(H.signoffHtml({}), "");
  assert.equal(H.signoffHtml({ signoff: [] }), "");
  const html = H.signoffHtml({ signoff: [["Question sheet", "question-sheet.html"], ["Mockup <v2>", "https://boards.example.test/mockup.html"], ["Bad", "javascript:alert(1)"]] });
  assert.match(html, /^<p class="signoff"><span class="meta">For sign-off:<\/span> /);
  assert.match(html, /<a href="question-sheet.html">Question sheet<\/a>/);
  assert.match(html, /<a href="https:\/\/boards.example.test\/mockup.html" rel="noopener">Mockup &lt;v2&gt;<\/a>/);
  assert.match(html, /<span>Bad<\/span>/, "an unsafe link is shown as text");
  assert.doesNotMatch(html, /javascript:/);
  const base = { id: "S1", name: "x", status: "decide" };
  assert.notEqual(H.sliceSig(base), H.sliceSig({ ...base, signoff: [["Mockup", "m.html"]] }), "a new sign-off link counts as a change");
});

test("status pills: known statuses keep their class, unknown ones are shown as planned", () => {
  for (const s of ["done", "doing", "planned", "blocked", "decide", "accepted"]) assert.equal(H.pillClass(s), s);
  assert.equal(H.pillClass("weird"), "planned");
  assert.equal(H.pillClass(undefined), "planned");
});

test("changed-since: new or different slices and decisions and new log rows are found", () => {
  const before = H.snapshot(fixture);
  assert.deepEqual(H.diffBoard(before, H.snapshot(fixture)), { slices: [], decisions: [], log: [], facts: [] });
  assert.deepEqual(H.diffBoard(null, H.snapshot(fixture)), { slices: [], decisions: [], log: [], facts: [] }, "first visit marks nothing");
  const next = JSON.parse(JSON.stringify(fixture));
  next.missions[1].slices[2].progress = 80;
  next.missions[1].slices.push({ id: "M1.9", name: "New", owner: "x", status: "planned", progress: 0, note: "" });
  next.decisions.find(x => x.id === "Q1").status = "accepted";
  next.log.unshift(["2026-11-09 09:00", "Something new", "e"]);
  const diff = H.diffBoard(before, H.snapshot(next));
  assert.deepEqual(diff.slices.sort(), ["M1.3", "M1.9"]);
  assert.deepEqual(diff.decisions, ["Q1"]);
  assert.equal(diff.log.length, 1);
  next.facts.unshift(["A new fact", "src"]); next.facts[1] = [`${next.facts[1][0]}, edited`, next.facts[1][1]];
  assert.deepEqual(H.diffBoard(before, H.snapshot(next)).facts, ["A new fact", `${fixture.facts[0][0]}, edited`], "a new or edited fact is changed");
  const old = { ...before }; delete old.facts;
  assert.deepEqual(H.diffBoard(old, H.snapshot(next)).facts, [], "a snapshot from before facts were kept marks no fact");
});

test("index keys: a log row or fact is keyed by its text, so a row added on top moves no key; twins get .2, .3", () => {
  const keys = H.textKeys("l", ["a|x", "b|y", "a|x", "a|x"]);
  assert.match(keys[0], /^l:[0-9a-f]{8}$/);
  assert.deepEqual(keys.slice(2), [`${keys[0]}.2`, `${keys[0]}.3`]);
  assert.notEqual(keys[0], keys[1]);
  assert.deepEqual(H.textKeys("l", ["new|z", "a|x", "b|y"]).slice(1), keys.slice(0, 2), "adding a row on top keeps the others' keys");
  assert.equal(H.textKeys("f", ["a|x"])[0].replace(/^f/, "l"), keys[0], "facts hash the same way under f:");
});

test("index keys: a note on a twin row detaches when the number of rows with its text changes, never moves", () => {
  const rows = texts => ({ l: H.textKeys("l", texts).map((key, i) => ({ key, label: `Done log › ${i}`, text: texts[i] })), f: [] });
  const two = rows(["a|x", "b|y", "a|x"]), [k1, , k2] = two.l.map(r => r.key);
  assert.equal(k2, `${k1}.2`);
  const onSecond = { id: "n", kind: "change", akey: k2, anchor: "Done log › 2", quote: "", text: "t", twins: 2 };
  assert.equal(H.reindexNote(onSecond, two).state, undefined, "same rows: kept");
  assert.equal(H.reindexNote(onSecond, rows(["c|z", "a|x", "b|y", "a|x"])).state, undefined, "another row added above: kept");
  for (const [what, texts] of [["an identical row added above", ["a|x", "a|x", "b|y", "a|x"]], ["the identical row above deleted", ["b|y", "a|x"]],
    ["an identical row added below", ["a|x", "b|y", "a|x", "a|x"]]]) {
    const r = H.reindexNote(onSecond, rows(texts));
    assert.equal(r.state, "detached", `${what}: detached`);
    assert.equal(r.akey, k2, `${what}: the key is not moved`);
  }
  const onFirst = { ...onSecond, akey: k1 };
  assert.equal(H.reindexNote(onFirst, rows(["b|y", "a|x"])).state, "detached", "the first twin, its twin deleted: detached (nothing says which one went)");
  assert.equal(H.reindexNote({ ...onSecond, state: "detached" }, two).state, undefined, "the count is back: kept again");
  assert.equal(H.reindexNote({ ...onSecond, twins: undefined }, two).state, "detached", "a note that does not know its count holds only without twins");
  assert.equal(H.reindexNote({ ...onFirst, twins: 1 }, rows(["a|x"])).state, undefined);
});

test("index keys: old position notes move to the one row that fits; edited or removed rows detach and come back", () => {
  const row = (k, label, text) => ({ key: k, label, text });
  const rows = { l: [row("l:aaaaaaaa", "Done log › 2026-11-09 09:00", "2026-11-09 09:00 New on top e"), row("l:bbbbbbbb", "Done log › 2026-11-08 09:58", "2026-11-08 09:58 Merged the filters e")],
    f: [row("f:cccccccc", "Facts › Intake volume", "Intake volume 41/s src"), row("f:dddddddd", "Facts › Intake volume", "Intake volume 190 peak src")] };
  const n = (akey, anchor, quote = "", extra = {}) => ({ id: "n", kind: "change", akey, anchor, quote, text: "t", ...extra });
  assert.equal(H.reindexNote(n("l:0", "Done log › 2026-11-08 09:58"), rows).akey, "l:bbbbbbbb", "old l:0 follows its row's label, not its position");
  assert.equal(H.reindexNote(n("l:0", "Done log › 2026-11-08 09:58"), rows).state, undefined);
  assert.equal(H.reindexNote(n("l:0", "Done log › 2026-11-08 09:58"), rows).twins, 1, "a migrated note stores how many rows have its text");
  assert.equal(H.reindexNote(n("f:1", "Facts › Intake volume", "190 peak"), rows).akey, "f:dddddddd", "the quote picks between two rows with one label");
  assert.equal(H.reindexNote(n("f:1", "Facts › Intake volume"), rows).state, "detached", "two rows fit: detached, never guessed");
  assert.equal(H.reindexNote(n("f:1", "Facts › Intake volume"), rows).akey, "f:1");
  assert.equal(H.reindexNote(n("l:4", "Done log › 2026-01-01 00:00"), rows).state, "detached", "no row fits");
  const gone = H.reindexNote(n("l:4", "Done log › 2026-11-08 09:58", "", { state: "detached" }), rows);
  assert.equal(gone.akey, "l:4", "an old note detached once stays detached");
  assert.equal(H.reindexNote(n("l:eeeeeeee", "Done log › x"), rows).state, "detached", "a text key no row has: detached");
  const back = H.reindexNote(n("l:bbbbbbbb", "Done log › 2026-11-08 09:58", "", { state: "detached" }), rows);
  assert.equal(back.state, undefined, "the row's text is back: kept again");
  assert.equal(back.akey, "l:bbbbbbbb");
  const twin = { l: [row("l:12345678", "Done log › a", "a"), row("l:12345678.2", "Done log › a", "a")] };
  assert.equal(H.reindexNote(n("l:12345678", "Done log › b", "", { twins: 2 }), twin).akey, "l:12345678", "an all-digit hash is a text key, not a position");
  assert.equal(H.reindexNote(n("l:12345678", "Done log › b", "", { twins: 2 }), twin).state, undefined);
  assert.equal(H.reindexNote(n("l:12345678.2", "Done log › a", "", { twins: 2 }), twin).akey, "l:12345678.2");
  for (const other of ["doc:x/p#0123abcd", "s:M1.1", "", undefined]) {
    const k = n(other, "A", "", { state: "edited" });
    assert.equal(H.reindexNote(k, rows), k, `${other} is left as it is`);
  }
});

test("orderMissions lists open missions first and finished ones after, keeping board order in each group", () => {
  const ms = [{ id: "A", status: "done" }, { id: "B", status: "doing" }, { id: "C", status: "done" }, { id: "D", status: "blocked" }, { id: "E", status: "planned" }];
  assert.deepEqual(H.orderMissions(ms).map(m => m.id), ["B", "D", "E", "A", "C"]);
  assert.deepEqual(H.orderMissions([]), []);
});

test("section placement keeps the old default: no place is before the missions", () => {
  assert.match(templateText, /before = sections\.filter\(s => s\.place !== "after" && s\.place !== "bottom"\)/);
  assert.match(templateText, /lead \+ sect\(before\) \+ \(docList\.length \? docsHtml\(\) : ""\) \+ toolbar \+ missionsBlock \+ sect\(upper\)/);
  assert.ok(fixture.sections.some(s => s.place === "after"), "the fixture uses the opt-in value");
});

test("mission anchors are keyed on the mission id and the old #mission-N form is kept as an alias", () => {
  assert.match(templateText, /idOf\(`m-\$\{m\.id\}`, used\)/);
  assert.match(templateText, /\^mission-\(\\d\+\)\$/);
  assert.doesNotMatch(templateText, /id="mission-\$\{i\}"/);
});

// The blocks of a small document, in page order, as keyDoc() hands them to blockKeys.
const DOC_ITEMS = [
  { type: "h", level: 1, id: "d-t", text: "T" }, { type: "p", text: "Intro" },
  { type: "h", level: 2, id: "d-options", text: "Options" }, { type: "p", text: "A" }, { type: "row", text: "1 2" }, { type: "row", text: "3 4" },
  { type: "h", level: 3, id: "d-why", text: "Why" }, { type: "p", text: "B" }, { type: "p", text: "C" },
  { type: "h", level: 2, id: "d-café-ok", text: " Café ok " }, { type: "h", level: 4, id: "d-deep", text: "Deep" }, { type: "code", text: "x = 1" }, { type: "quote", text: "Q" },
  { type: "section", id: "d-footnotes", text: "Footnotes" }, { type: "li", text: "Note." },
];

test("document blocks: the key holds the doc id, heading path, type and a text hash; the label counts blocks", () => {
  const out = H.blockKeys("notes", "T", DOC_ITEMS), h = t => H.textHash(t);
  assert.deepEqual(out.map(o => o && o.key), [
    `doc:notes/h#${h("T")}`, `doc:notes/p#${h("Intro")}`,
    `doc:notes/d-options/h#${h("Options")}`, `doc:notes/d-options/p#${h("A")}`, `doc:notes/d-options/row#${h("1 2")}`, `doc:notes/d-options/row#${h("3 4")}`,
    `doc:notes/d-options/d-why/h#${h("Why")}`, `doc:notes/d-options/d-why/p#${h("B")}`, `doc:notes/d-options/d-why/p#${h("C")}`,
    `doc:notes/d-caf%C3%A9-ok/h#${h("Café ok")}`, `doc:notes/d-caf%C3%A9-ok/h#${h("Deep")}`, `doc:notes/d-caf%C3%A9-ok/code#${h("x = 1")}`, `doc:notes/d-caf%C3%A9-ok/quote#${h("Q")}`,
    null, `doc:notes/d-footnotes/li#${h("Note.")}`,
  ]);
  assert.deepEqual(out.map(o => o && o.label), [
    "T", "T › paragraph 1", "T › Options", "T › Options › paragraph 1", "T › Options › table row 1", "T › Options › table row 2",
    "T › Options › Why", "T › Options › Why › paragraph 1", "T › Options › Why › paragraph 2",
    "T › Café ok", "T › Café ok › Deep", "T › Café ok › code block 1", "T › Café ok › quote 1", null, "T › Footnotes › list item 1",
  ]);
  assert.equal(H.blockKeys("n", "T", [{ type: "h", level: 3, id: "d-x", text: "X" }, { type: "p", text: "y" }])[1].key, `doc:n/d-x/p#${h("y")}`, "an h3 with no h2 above starts its own path");
  assert.equal(H.blockKeys("n", "T", [{ type: "src", text: "# T" }])[0].key, `doc:n/src#${h("# T")}`, "a page without pandoc is one block");
  const twins = H.blockKeys("n", "T", [{ type: "li", text: "TBD" }, { type: "li", text: " TBD" }, { type: "p", text: "TBD" }, { type: "li", text: "TBD" }]).map(o => o.key);
  assert.deepEqual(twins, [`doc:n/li#${h("TBD")}`, `doc:n/li#${h("TBD")}.2`, `doc:n/p#${h("TBD")}`, `doc:n/li#${h("TBD")}.3`], "the same text twice in a section: a suffix");
});

test("document blocks: the hash ignores whitespace; an edit changes one key and an insert above changes none", () => {
  assert.match(H.textHash("x"), /^[0-9a-f]{8}$/);
  assert.equal(H.textHash(""), "811c9dc5", "FNV-1a offset basis");
  assert.equal(H.textHash("a"), "e40c292c", "FNV-1a of 'a'");
  assert.equal(H.textHash("  a \n\t b "), H.textHash("a b"));
  const keys = items => H.blockKeys("n", "T", items).map(o => o && o.key), before = keys(DOC_ITEMS), edited = structuredClone(DOC_ITEMS);
  edited[4].text = "1 2 (edited)";
  const after = keys(edited);
  assert.notEqual(after[4], before[4]);
  assert.deepEqual(after.filter((_, i) => i !== 4), before.filter((_, i) => i !== 4), "every other key stays");
  const inserted = keys([...DOC_ITEMS.slice(0, 3), { type: "p", text: "New" }, ...DOC_ITEMS.slice(3)]);
  assert.deepEqual(inserted.filter((_, i) => i !== 3), before, "a block inserted above shifts no key (the slice 2 limit is gone)");
  assert.equal(H.migrateKey("doc:n/d-options/row2#0123abcd"), "doc:n/d-options/row#0123abcd");
  assert.equal(H.migrateKey("doc:n/p#0123abcd.2"), "doc:n/p#0123abcd.2", "a text key is left alone");
});

// A document before and after an edit script: P1 edited outside a quote, P2 edited, P3 deleted, P4 moved to the other
// section, F4 untouched. The F paragraphs keep the edited blocks apart, as rule 2 needs both neighbours.
const P = {
  P1: "The sync worker retries every failed call with no upper bound at all.", P1e: "Today the sync worker retries every failed call with no upper bound at all.",
  P2: "Retries are cheap for us and expensive for the partner in every case.", P2e: "Retries cost us little and cost the partner a great deal in every case.",
  P3: "Nobody is paged until the queue is already full, which is far too late.",
  P4: "Option B shares one budget per partner across every job that we run.",
  F1: "One queue grew to forty thousand retries during the last outage window.", F2: "The partner's rate limit stayed saturated for an hour after it recovered.",
  F3: "A retry storm hides the first error behind thousands of copies of itself.", F4: "Option C is a circuit breaker only, with no budget at all for any job.",
};
const docItems = (ctx, opts) => [{ type: "h", level: 1, id: "d-t", text: "Retry budget" }, { type: "h", level: 2, id: "d-context", text: "Context" },
  ...ctx.map(text => ({ type: "p", text })), { type: "h", level: 2, id: "d-options", text: "Options" }, ...opts.map(text => ({ type: "p", text }))];
const blocksOf = items => H.blockKeys("design", "Retry budget", items).filter(Boolean);
const V1 = blocksOf(docItems([P.P1, P.F1, P.P2, P.F2, P.P3, P.F3], [P.P4, P.F4]));
const V2 = blocksOf(docItems([P.P1e, P.F1, P.P2e, P.F2, P.F3, P.P4], [P.F4]));
const noteOn = (blocks, text, quote = "") => { const i = blocks.findIndex(b => b.text === text); return { akey: blocks[i].key, anchor: blocks[i].label, quote, at: H.noteAnchor(blocks, i, quote), state: "kept" }; };

test("re-anchoring: after the edit script the notes come out kept, edited, detached, moved and kept", () => {
  const rows = [["P1", "no upper bound"], ["P2"], ["P3"], ["P4"], ["F4"]].map(([k, q]) => [k, H.reanchor(noteOn(V1, P[k], q), V2)]);
  assert.deepEqual(Object.fromEntries(rows.map(([k, r]) => [k, r.state])), { P1: "kept", P2: "edited", P3: "detached", P4: "moved", F4: "kept" });
  const at = t => V2.find(b => b.text === t);
  assert.equal(rows[0][1].akey, at(P.P1e).key, "a quote intact in its edited block: kept, with the block's new key");
  assert.equal(rows[0][1].at.exact, "no upper bound");
  assert.equal(rows[1][1].akey, at(P.P2e).key); assert.equal(rows[1][1].at.exact, P.P2, "edited: the note keeps the text it was written on");
  assert.equal(rows[2][1].akey, V1.find(b => b.text === P.P3).key, "detached: the old key, which marks no block");
  assert.ok(!V2.some(b => b.key === rows[2][1].akey)); assert.equal(rows[2][1].label, "Retry budget › Context › paragraph 5"); assert.equal(rows[2][1].at.exact, P.P3);
  assert.equal(rows[3][1].akey, at(P.P4).key); assert.equal(rows[3][1].label, "Retry budget › Context › paragraph 6", "moved: the new place's label");
  assert.equal(rows[4][1].akey, at(P.F4).key);
  const again = H.reanchor({ ...noteOn(V1, P.P2), ...rows[1][1] }, V2);
  assert.equal(again.state, "edited", "on the next load the key matches, and the note still says it was edited");
});

test("re-anchoring never picks one of several places", () => {
  // A quote found in two blocks with neither context matching: detached, not the first one.
  const a = blocksOf(docItems(["alpha budget per partner here", "filler one", "beta budget per partner here"], [])), n = noteOn(a, "alpha budget per partner here", "budget per partner");
  assert.equal(n.at.count, 2);
  assert.equal(H.reanchor(n, blocksOf(docItems(["filler one", "beta budget per partner here"], []))).state, "detached", "the other copy is not the note's block");
  assert.equal(H.reanchor(n, blocksOf(docItems(["gamma first", "alpha budget per partner here", "filler one", "beta budget per partner here"], []))).state, "kept", "its context still finds it");
  // Twins: a note on the second of three "TBD" items keeps it only where the neighbours match.
  const tw = blocksOf(docItems(["P", "TBD", "TBD", "TBD", "Q"], [])), t2 = { ...noteOn(tw, "TBD"), akey: tw[4].key, at: H.noteAnchor(tw, 4, "") };
  assert.match(t2.akey, /\.2$/);
  assert.equal(H.reanchor(t2, tw).state, "kept");
  const r = H.reanchor(t2, blocksOf(docItems(["P", "TBD", "TBD", "Q"], [])));
  assert.notEqual(r.state, "kept", "deleting a twin above shifts the suffix; the third TBD does not take the note");
  assert.notEqual(r.state, "moved");
});

test("re-anchoring: a twin is kept only while its section has as many twins and its neighbours match", () => {
  // Twins longer than the 32-character context: the middle ones have identical neighbour windows.
  const L = "This line is repeated on purpose in the run below.", run = n => docItems(["Opening paragraph before the run.", ...Array(n).fill(L), "Closing paragraph after the run."], []);
  const on = (bl, nth) => { const i = bl.findIndex(b => b.text === L) + nth - 1; return { akey: bl[i].key, anchor: bl[i].label, quote: "", at: H.noteAnchor(bl, i, ""), state: "kept" }; };
  const v4 = blocksOf(run(4)), v5 = blocksOf(run(5)), n4 = on(v4, 2), n5 = on(v5, 3);
  assert.equal(n4.at.twins, 4);
  assert.equal(H.reanchor(n5, v5).state, "kept", "an unchanged run keeps a note on a middle twin, though three twins have the same neighbours");
  assert.equal(H.reanchor(n5, v5).i, v5.findIndex(b => b.text === L) + 2);
  const drop = (items, nth) => items.filter((it, i) => i !== items.findIndex(x => x.text === L) + nth - 1);
  assert.equal(H.reanchor(n4, blocksOf(drop(run(4), 1))).state, "detached", "4 twins, one deleted: nothing says which, so the note detaches");
  assert.equal(H.reanchor(n5, blocksOf(drop(run(5), 1))).state, "detached", "5 twins, one deleted");
  assert.equal(H.reanchor(n5, blocksOf(drop(run(5), 5))).state, "detached", "5 twins, the last deleted: the edited path takes no twin either");
});

test("re-anchoring: one block that holds the text, in the same section but not in place, is a move, not kept", () => {
  const v1 = blocksOf(docItems(["First paragraph: the worker retries with no upper bound today.", P.F1, P.F2], []));
  const sel = noteOn(v1, "First paragraph: the worker retries with no upper bound today.", "no upper bound");
  const other = blocksOf(docItems([P.F1, P.F2, "Another paragraph, written later, also says no upper bound for now."], []));
  const r = H.reanchor(sel, other);
  assert.equal(r.state, "moved", "the words alone, elsewhere in the section, are no evidence it stayed");
  const whole = noteOn(v1, P.F1), reordered = H.reanchor(whole, blocksOf(docItems([P.F2, "First paragraph: the worker retries with no upper bound today.", P.F1], [])));
  assert.equal(reordered.state, "kept", "its key matches: the same text in the same section");
  const LP = "Some words at the start that we will edit. The worker retries with no upper bound today, tomorrow and on every day after.";
  const lp = noteOn(blocksOf(docItems([LP, P.F1, P.F2], [])), LP, "no upper bound");
  const moved2 = blocksOf(docItems([LP.replace("Some words", "Other words"), "A new paragraph in between.", P.F1, P.F2], []));
  assert.equal(H.reanchor(lp, moved2).state, "kept", "its block edited and a new neighbour: the words around its quote still say it stayed");
});

test("re-anchoring migrates slice 2 keys: unchanged text kept, anything else detached", () => {
  const h = H.textHash;
  const s2 = (key, quote = "") => ({ akey: key, anchor: "old label", quote, kind: "change", text: "t" });
  assert.deepEqual((({ state, akey }) => ({ state, akey }))(H.reanchor(s2(`doc:design/d-context/p3#${h(P.P2)}`), V1)), { state: "kept", akey: V1.find(b => b.text === P.P2).key });
  assert.equal(H.reanchor(s2(`doc:design/d-context/p3#${h(P.P2)}`), V2).state, "detached", "edited: no context to check, so detached");
  assert.equal(H.reanchor(s2(`doc:design/d-options/p1#${h(P.P4)}`, "one budget per partner"), V2).state, "detached", "moved text: without context a copy could be the wrong block");
  const tw = blocksOf(docItems(["TBD", "TBD"], []));
  assert.equal(H.reanchor(s2(`doc:design/d-context/p2#${h("TBD")}`), tw).state, "detached", "a slice 2 key on one of two twins");
  assert.equal(H.reanchor(s2("doc:design/d-context/p1#0123abcd"), V1).label, "old label");
});

test("idOf makes unique DOM ids from any text", () => {
  const used = new Set(["needs"]);
  assert.equal(H.idOf("M2.4", used), "M2.4");
  assert.equal(H.idOf("M2.4", used), "M2.4-2");
  assert.equal(H.idOf("needs", used), "needs-2");
  assert.equal(H.idOf("a b<c>", used), "a_b_c_");
  assert.equal(H.idOf("", used), "x");
});

// ---- design tokens --------------------------------------------------------------------------------------------------

function tokenBlocks() {
  const css = /<style>([\s\S]*?)<\/style>/.exec(templateText)[1];
  const grab = re => { const m = re.exec(css); assert.ok(m, String(re)); return Object.fromEntries([...m[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(x => [x[1], x[2].trim()])); };
  const light = grab(/\n  :root \{([\s\S]*?)\n  \}/);
  const dark = grab(/:root\[data-theme="dark"\] \{([\s\S]*?)\n  \}/);
  const media = grab(/:root:not\(\[data-theme="light"\]\) \{([\s\S]*?)\n    \}/);
  return { light, dark: { ...light, ...dark }, darkOnly: dark, media };
}
const rgb = hex => { const h = hex.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, pct) => a.map((v, i) => Math.round(v * pct + b[i] * (1 - pct)));

test("the token names the board index page copies are all present", () => {
  const { light } = tokenBlocks();
  const need = ["font", "mono", "fs-xs", "fs-sm", "fs-md", "fs-lg", "fs-xl", "fs-2xl", "fs-3xl", "lh-tight", "lh-body", "sp-1", "sp-2", "sp-3", "sp-4", "sp-5", "sp-6", "sp-7",
    "r-sm", "r-md", "r-lg", "r-pill", "tap", "bar-h", "rail-w", "sheet-w", "bg", "surface", "surface-2", "line", "line-strong", "text", "muted", "accent", "accent-ink", "accent-soft",
    "focus", "scrim", "shadow", "shadow-up", "new", "ok", "ok-soft", "ok-bar", "doing", "doing-soft", "blocked", "blocked-soft", "decide", "decide-soft", "planned", "planned-soft"];
  for (const n of [...need, "fs-meta"]) assert.ok(`--tb-${n}` in light, `--tb-${n}`);
  for (const r of ["ours", "provider", "person", "store", "legacy", "risk", "done"]) for (const k of ["fill", "line"]) assert.ok(`--role-${r}-${k}` in light, `--role-${r}-${k}`);
  assert.equal(light["--tb-tap"], "44px");
  assert.equal(light["--tb-fs-md"], "15px");
  assert.equal(light["--tb-fs-xs"], "12px");
});

test("both dark blocks (manual and system) define the same values and cover every themed token", () => {
  const { light, darkOnly, media } = tokenBlocks();
  assert.deepEqual(media, darkOnly);
  for (const k of Object.keys(darkOnly)) assert.ok(k in light, k);
  const themed = Object.keys(light).filter(k => /^--(tb-(bg|surface|surface-2|line|line-strong|text|muted|accent|accent-ink|accent-soft|focus|scrim|shadow|shadow-up|new|ok|ok-soft|ok-bar|doing|doing-soft|blocked|blocked-soft|decide|decide-soft|planned|planned-soft)|role-.*)$/.test(k));
  for (const k of themed) assert.ok(k in darkOnly, `dark value for ${k}`);
});

test("text and control contrast meets WCAG AA in light and dark", () => {
  const { light, dark } = tokenBlocks();
  for (const [name, t] of [["light", light], ["dark", dark]]) {
    const c = k => rgb(t[`--tb-${k}`]);
    const text = [
      ["text/bg", "text", "bg"], ["text/surface", "text", "surface"], ["muted/bg", "muted", "bg"], ["muted/surface", "muted", "surface"], ["muted/surface-2", "muted", "surface-2"],
      ["accent/surface", "accent", "surface"], ["accent/accent-soft", "accent", "accent-soft"], ["accent-ink/accent", "accent-ink", "accent"], ["new/surface", "new", "surface"], ["new/bg", "new", "bg"],
      ["ok/ok-soft", "ok", "ok-soft"], ["doing/doing-soft", "doing", "doing-soft"], ["blocked/blocked-soft", "blocked", "blocked-soft"], ["decide/decide-soft", "decide", "decide-soft"],
      ["planned/planned-soft (also the disabled button)", "planned", "planned-soft"], ["blocked/surface", "blocked", "surface"], ["decide/surface", "decide", "surface"], ["ok/surface", "ok", "surface"],
    ];
    for (const [label, fg, bg] of text) assert.ok(ratio(c(fg), c(bg)) >= 4.5, `${name} ${label} ${ratio(c(fg), c(bg)).toFixed(2)}`);
    // The Needs-you card and the blocked/decide stat tiles sit on a tint of their soft colour.
    const needsBg = mix(c("decide-soft"), c("surface"), 0.55);
    for (const fg of ["text", "decide", "muted"]) assert.ok(ratio(c(fg), needsBg) >= 4.5, `${name} ${fg} on the needs card ${ratio(c(fg), needsBg).toFixed(2)}`);
    const clearBg = mix(c("ok-soft"), c("surface"), 0.55);
    assert.ok(ratio(c("text"), clearBg) >= 4.5, `${name} text on the clear needs card`);
    // Non-text: control borders, focus ring and the decide dot on the card they sit on.
    for (const bg of ["bg", "surface"]) { assert.ok(ratio(c("line-strong"), c(bg)) >= 3, `${name} line-strong/${bg}`); assert.ok(ratio(c("focus"), c(bg)) >= 3, `${name} focus/${bg}`); }
    assert.ok(ratio(c("ok-bar"), c("surface")) >= 3, `${name} progress fill`);
    for (const r of ["ours", "provider", "person", "store", "legacy", "risk", "done"]) assert.ok(ratio(rgb(t[`--role-${r}-line`]), rgb(t[`--role-${r}-fill`])) >= 3, `${name} role ${r} outline`);
    assert.ok(ratio(c("text"), c("accent")) >= 1, "sanity");
  }
});

test("sizes: tap targets, input font and minimum text size are in the stylesheet", () => {
  const css = /<style>([\s\S]*?)<\/style>/.exec(templateText)[1];
  assert.match(css, /\.search input \{[^}]*font-size: 16px/, "16px inputs so iOS does not zoom");
  assert.match(css, /\.composer textarea \{[^}]*font-size: 16px/);
  assert.match(css, /\.chip \{[^}]*min-height: var\(--tb-tap\)/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.match(css, /:focus-visible \{ outline: 3px solid var\(--tb-focus\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media print/);
  assert.match(css, /forced-colors/);
  const px = [...css.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].map(m => +m[1]);
  assert.ok(px.every(v => v >= 12), `no literal font-size under 12px: ${px.filter(v => v < 12)}`);
  assert.match(templateText, /<noscript id="summary">/);
  assert.match(templateText, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
});

// ---- fixtures --------------------------------------------------------------------------------------------------------

test("the fixture is a synthetic board that covers every state the page draws", () => {
  assert.ok(fixture.missions.length >= 3);
  assert.ok(fixture.missions.some(m => m.status === "done"), "a done mission, so the collapse shows");
  for (const s of ["planned", "doing", "blocked", "done", "decide"]) assert.ok(fixture.missions.some(m => m.slices.some(x => x.status === s)), s);
  assert.equal(fixture.decisions.length, 6);
  assert.ok(fixture.decisions.some(d => d.status === "accepted") && fixture.decisions.some(d => d.status === "decide"));
  assert.ok(fixture.needs.some(n => typeof n === "object" && n.href) && fixture.log.length && fixture.facts.length && fixture.links.length);
  assert.ok(Object.keys(fixture.diagrams).length >= 2);
  assert.ok(fixture.missions.some(m => m.slices.some(x => x.diagram && /^stateDiagram/.test(fixture.diagrams[x.diagram]))), "a slice shows a statechart");
  assert.ok(fixture.missions.some(m => m.slices.some(x => (x.signoff || []).length)), "a slice carries sign-off links");
  const text = JSON.stringify(fixture);
  assert.doesNotMatch(text, /@(?!demo-rig)\w+\.\w+/, "no real mail or seat domains");
  assert.doesNotMatch(text, /https?:\/\/(?!\w+\.example\.test)/, "only example.test URLs");
  const empty = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "empty.json"), "utf8"));
  assert.deepEqual([empty.missions, empty.decisions, empty.needs, empty.log, empty.docs], [[], [], [], [], []]);
  assert.deepEqual(fixture.docs, [{ id: "design-notes", src: "design-notes.md" }]);
  const doc = fs.readFileSync(path.join(dir, "fixtures", "design-notes.md"), "utf8");
  assert.ok(doc.split("\n").some(l => /^\|/.test(l) && l.split("|").length >= 9), "a wide table, for the phone layout");
  assert.ok(/^```/m.test(doc) && doc.split("\n").some(l => l.length > 120 && /^\s/.test(l)), "a code block with a long line");
  assert.doesNotMatch(doc, /https?:\/\/(?!\w+\.example\.test)/, "only example.test URLs");
});

// ---- server sign-in ----------------------------------------------------------------------------------------------

// Start server.cjs on a scratch root with one synthetic board; owners (if given) is the .board-owners text.
async function server(owners, mode = 0o600) {
  const root = tmp();
  put(root, "demo/audit/sample", { title: "Sample", org: "demo", project: "audit", slug: "sample" });
  if (owners !== undefined) fs.writeFileSync(path.join(root, ".board-owners"), owners, { mode });
  if (owners !== undefined) fs.chmodSync(path.join(root, ".board-owners"), mode);
  const port = 47900 + Math.floor(Math.random() * 900);
  const child = require("node:child_process").spawn(process.execPath, [path.join(dir, "server.cjs")], { env: { PATH: process.env.PATH, OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(ok => child.stdout.once("data", ok));
  const base = `http://127.0.0.1:${port}/demo/audit/sample`;
  const post = headers => fetch(`${base}/feedback`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ notes: [{ id: "n1", kind: "change", anchor: "M1", text: "x" }] }) });
  const hello = async headers => {
    const ac = new AbortController(); const r = await fetch(`${base}/events`, { headers, signal: ac.signal });
    const reader = r.body.getReader(); let text = "";
    while (!/\n\n/.test(text)) text += new TextDecoder().decode((await reader.read()).value);
    ac.abort(); return JSON.parse(/data: (.*)/.exec(text)[1]);
  };
  const token = fs.readFileSync(path.join(root, ".board-token"), "utf8").trim();
  return { root, base, post, hello, token, stop: () => child.kill() };
}

test("sign-in: an allowlisted Tailscale login sends feedback, and hello names the person", async () => {
  const s = await server("# owners\nowner@example.com\n");
  try {
    const r = await s.post({ "tailscale-user-login": "Owner@Example.com", "tailscale-user-name": "Sample Owner" });
    assert.equal(r.status, 202);
    assert.equal(fs.readdirSync(path.join(s.root, "demo/audit/sample/feedback/inbox")).length, 1);
    assert.deepEqual(await s.hello({ "tailscale-user-login": "owner@example.com", "tailscale-user-name": "Sample Owner" }), { auth: true, who: "Sample Owner" });
  } finally { s.stop(); }
});

test("sign-in: refused for an unlisted login, for no header and no cookie, and for a header with an empty or missing list", async () => {
  for (const owners of ["owner@example.com\n", "", undefined]) {
    const s = await server(owners);
    try {
      if (owners) assert.equal((await s.post({ "tailscale-user-login": "other@example.com" })).status, 401);
      else assert.equal((await s.post({ "tailscale-user-login": "owner@example.com" })).status, 401, `owners ${JSON.stringify(owners)}`);
      assert.equal((await s.post({})).status, 401);
      assert.deepEqual(await s.hello({ "tailscale-user-login": "other@example.com" }), { auth: false });
    } finally { s.stop(); }
  }
});

test("sign-in: an allowlist others can read or write is ignored, and the token cookie still works", async () => {
  const s = await server("owner@example.com\n", 0o644);
  try {
    assert.equal((await s.post({ "tailscale-user-login": "owner@example.com" })).status, 401);
    assert.equal((await s.post({ cookie: `board_k=${s.token}` })).status, 202);
    assert.deepEqual(await s.hello({ cookie: `board_k=${s.token}` }), { auth: true });
  } finally { s.stop(); }
});

test("sign-in: a same-origin browser on this machine is signed in; cross-site, proxied or a rebound name is not", async () => {
  const s = await server();
  try {
    const local = { "sec-fetch-site": "same-origin" };
    assert.equal((await s.post(local)).status, 202);
    assert.deepEqual(await s.hello({ "sec-fetch-site": "none" }), { auth: true, who: "this machine" });
    assert.equal((await s.post({ "sec-fetch-site": "cross-site" })).status, 401, "another site's page");
    assert.equal((await s.post({ ...local, "x-forwarded-for": "100.64.0.9" })).status, 401, "proxied through tailscale serve");
    assert.equal((await s.post({ ...local, "tailscale-user-login": "other@example.com" })).status, 401, "a tailnet request");
    const port = new URL(s.base).port;
    const rebound = await new Promise((ok, no) => {
      const req = require("node:http").request({ host: "127.0.0.1", port, path: "/demo/audit/sample/feedback", method: "POST", headers: { host: `evil.example:${port}`, "sec-fetch-site": "same-origin", "content-type": "application/json" } }, r => { r.resume(); ok(r.statusCode); });
      req.on("error", no); req.end(JSON.stringify({ notes: [{ id: "n1", text: "x" }] }));
    });
    assert.equal(rebound, 401, "a DNS-rebound name");
  } finally { s.stop(); }
});

// ---- board chat: POST /chat and GET /thread --------------------------------------------------------------------

test("feedback: a note keeps a well-formed document block key and state; anything else is dropped and the note kept", async () => {
  const s = await server();
  try {
    const good = [...H.blockKeys("design-notes", "T", DOC_ITEMS).filter(Boolean).map(o => o.key), "doc:d/p#0123abcd.2", "doc:d/li#0123abcd.17", "doc:d/d-x/row2#0123abcd"];
    const bad = [`doc:design-notes/d-options/row1#${"0".repeat(7)}`, "doc:Design/p1#0123abcd", "doc:d/p0#0123abcd", "doc:d/x1#0123abcd", "s:M1/M1.1",
      "doc:d/<script>/p1#0123abcd", `doc:d/${"a/".repeat(150)}p1#0123abcd`, "doc:d/p1#0123abcd\n", 42, { key: "doc:d/p1#0123abcd" },
      "doc:d/p#0123abcd.1", "doc:d/p#0123abcd.", "doc:d/p#0123abcd.2.2"];
    const states = ["kept", "edited", "moved", "detached", "lost", "Kept", "", 1, null];
    const notes = [...good, ...bad].map((key, i) => ({ id: `n${i}`, kind: "change", anchor: `A${i}`, text: "t", key, state: states[i % states.length] }));
    const r = await fetch(`${s.base}/feedback`, { method: "POST", headers: { "content-type": "application/json", cookie: `board_k=${s.token}` }, body: JSON.stringify({ notes }) });
    assert.equal(r.status, 202);
    const inbox = path.join(s.root, "demo/audit/sample/feedback/inbox");
    const [item] = fs.readdirSync(inbox).map(f => JSON.parse(fs.readFileSync(path.join(inbox, f), "utf8")));
    assert.equal(item.notes.length, notes.length, "every note is kept");
    assert.deepEqual(item.notes.slice(0, good.length).map(n => n.key), good);
    for (const n of item.notes.slice(good.length)) assert.equal("key" in n, false, JSON.stringify(n));
    assert.deepEqual(item.notes.map(n => n.state), notes.map(n => (["kept", "edited", "moved", "detached"].includes(n.state) ? n.state : undefined)), "state: one of four words, else dropped");
    assert.ok(good.every(k => k.length <= 300) && `doc:d/${"a/".repeat(150)}p1#0123abcd`.length > 300);
  } finally { s.stop(); }
});

test("feedback: an answer keeps its choices, Other and recommended in shape; who comes from the sign-in, never the body", async () => {
  const s = await server("owner@example.com\n");
  try {
    const key = "doc:questions/d-retry-budget/q#0123abcd";
    const notes = [
      { id: "a1", kind: "answer", anchor: "Q", key, quote: "Which?", text: "", choices: ["Shared per partner"], other: "", recommended: true, who: "someone else", extra: 1 },
      { id: "a2", kind: "answer", anchor: "Q", key, text: "a note", choices: Array.from({ length: 25 }, (_, i) => `c${i}`).concat(["x".repeat(300), 7, "", null]), other: "o".repeat(2500), recommended: "yes" },
      { id: "a3", kind: "answer", anchor: "Q", key, text: "", choices: "Shared", other: "Something else" },
      { id: "a4", kind: "answer", anchor: "Q", key, text: " ", choices: [], other: " " },
      { id: "c1", kind: "change", anchor: "A", text: "t", choices: ["dropped"], recommended: true },
    ];
    const r = await fetch(`${s.base}/feedback`, { method: "POST", headers: { "content-type": "application/json", "tailscale-user-login": "owner@example.com", "tailscale-user-name": "Sample Owner" }, body: JSON.stringify({ notes, who: "Mallory" }) });
    assert.equal(r.status, 202);
    const inbox = path.join(s.root, "demo/audit/sample/feedback/inbox");
    const [item] = fs.readdirSync(inbox).map(f => JSON.parse(fs.readFileSync(path.join(inbox, f), "utf8")));
    assert.equal(item.who, "Sample Owner", "who is the signed-in name");
    assert.deepEqual(item.notes.map(n => n.id), ["a1", "a2", "a3", "c1"], "an answer with no choice, no Other and no note is dropped");
    assert.deepEqual(item.notes[0], { id: "a1", kind: "answer", anchor: "Q", quote: "Which?", text: "", key, choices: ["Shared per partner"], other: "", recommended: true });
    assert.equal(item.notes[1].choices.length, 20);
    assert.ok(item.notes[1].choices.every(c => typeof c === "string" && c.length <= 200));
    assert.equal(item.notes[1].other.length, 2000);
    assert.equal(item.notes[1].recommended, false, "recommended is true only as the boolean");
    assert.deepEqual([item.notes[2].choices, item.notes[2].other], [[], "Something else"]);
    assert.equal("choices" in item.notes[3] || "recommended" in item.notes[3], false, "only an answer carries answer fields");
    const c = await fetch(`${s.base}/feedback`, { method: "POST", headers: { "content-type": "application/json", cookie: `board_k=${s.token}` }, body: JSON.stringify({ notes: [notes[0]], who: "Mallory" }) });
    assert.equal(c.status, 202);
    const files = fs.readdirSync(inbox).sort(), last = JSON.parse(fs.readFileSync(path.join(inbox, files[files.length - 1]), "utf8"));
    assert.equal("who" in last, false, "the login link names nobody, and the body cannot");
  } finally { s.stop(); }
});

const chatOf = (s, headers, body) => fetch(`${s.base}/chat`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const threadOf = (s, headers, q = "") => fetch(`${s.base}/thread${q}`, { headers });

test("chat and thread: the token and a listed login are accepted, anything else is refused", async () => {
  const s = await server("owner@example.com\n");
  try {
    const listed = { "tailscale-user-login": "owner@example.com", "tailscale-user-name": "Sample Owner" };
    for (const h of [{ cookie: `board_k=${s.token}` }, listed]) {
      assert.equal((await chatOf(s, h, { text: "hello" })).status, 202);
      assert.equal((await threadOf(s, h)).status, 200);
    }
    for (const h of [{}, { "tailscale-user-login": "other@example.com" }, { cookie: "board_k=nope" }]) {
      assert.equal((await chatOf(s, h, { text: "hello" })).status, 401);
      assert.equal((await threadOf(s, h)).status, 401, "a browser that is not signed in sees no thread");
    }
    const inbox = path.join(s.root, "demo/audit/sample/feedback/inbox");
    const items = fs.readdirSync(inbox).sort().map(f => JSON.parse(fs.readFileSync(path.join(inbox, f), "utf8")));
    assert.equal(items.length, 2);
    assert.deepEqual(Object.keys(items[1]).sort(), ["board", "id", "kind", "received_at", "text", "who"]);
    assert.equal(items[1].kind, "chat");
    assert.equal(items[1].who, "Sample Owner");
    assert.equal((await chatOf(s, { cookie: `board_k=${s.token}` }, { text: "   " })).status, 400, "an empty message is refused");
  } finally { s.stop(); }
});

test("thread: notes and chat in send order, each with its state and the seat's reply", async () => {
  const s = await server();
  try {
    const k = { cookie: `board_k=${s.token}` };
    const a = await (await s.post(k)).json();
    const b = await (await chatOf(s, k, { text: "What is blocking **M2.3**?", anchor: "M2 › M2.3", quote: "Retry and backoff" })).json();
    const c = await (await chatOf(s, k, { text: "and the sandbox?" })).json();
    const fb = path.join(s.root, "demo/audit/sample/feedback");
    // The bridge moves a delivered item to processing/ and writes status and done.
    fs.renameSync(path.join(fb, "inbox", `${a.id}.json`), path.join(fb, "processing", `${a.id}.json`));
    fs.renameSync(path.join(fb, "inbox", `${b.id}.json`), path.join(fb, "processing", `${b.id}.json`));
    fs.writeFileSync(path.join(fb, "status", `${a.id}.json`), JSON.stringify({ id: a.id, state: "done", at: "2026-11-08T21:00:00Z" }));
    fs.writeFileSync(path.join(fb, "done", `${a.id}.json`), JSON.stringify({ id: a.id, reply: "Applied.", at: "2026-11-08T21:00:00Z" }));
    fs.writeFileSync(path.join(fb, "status", `${b.id}.json`), JSON.stringify({ id: b.id, state: "working", at: "2026-11-08T21:01:00Z" }));
    const r = await threadOf(s, k);
    assert.equal(r.status, 200);
    const { items } = await r.json();
    assert.deepEqual(items.map(i => [i.id, i.kind, i.state]), [[a.id, "notes", "done"], [b.id, "chat", "working"], [c.id, "chat", "queued"]]);
    assert.equal(items[0].reply, "Applied.");
    assert.equal(items[0].notes[0].text, "x");
    assert.equal(items[1].text, "What is blocking **M2.3**?");
    assert.equal(items[1].anchor, "M2 › M2.3");
    assert.equal(items[1].reply, undefined);
    const last = await (await threadOf(s, k, "?limit=2")).json();
    assert.deepEqual(last.items.map(i => i.id), [b.id, c.id], "limit keeps the newest, oldest first");
  } finally { s.stop(); }
});

// ---- board chat: the safe markdown renderer in template.html -----------------------------------------------------

// Every tag the renderer may emit, and the only attribute values it may write.
const tagsOk = html => {
  for (const [, tag, attrs] of html.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
    assert.ok(["p", "br", "strong", "em", "code", "pre", "ul", "ol", "li", "a"].includes(tag), `tag <${tag}> in ${html}`);
    const rest = attrs.replace(/ href="https?:\/\/[^"<>\s]*"| target="_blank"| rel="noopener noreferrer"| start="\d+"/g, "");
    assert.equal(rest.trim(), "", `unexpected attributes ${attrs} in ${html}`);
  }
};

test("markdown: paragraphs, bold, italic, code, lists and http(s) links render", () => {
  const { md } = H;
  const html = md("Hi **there**, *you* and _me_.\nSecond line `a<b`\n\n- one\n- two with [docs](https://example.com/a_b_c?x=1&y=2)\n\n3. three\n4. four\n\n```\n<b>raw</b>\n```\nsee https://example.com/x.");
  tagsOk(html);
  assert.match(html, /<p>Hi <strong>there<\/strong>, <em>you<\/em> and <em>me<\/em>\.<br>Second line <code>a&lt;b<\/code><\/p>/);
  assert.match(html, /<ul><li>one<\/li><li>two with <a href="https:\/\/example\.com\/a_b_c\?x=1&amp;y=2" target="_blank" rel="noopener noreferrer">docs<\/a><\/li><\/ul>/);
  assert.match(html, /<ol start="3"><li>three<\/li><li>four<\/li><\/ol>/);
  assert.match(html, /<pre><code>&lt;b&gt;raw&lt;\/b&gt;<\/code><\/pre>/);
  assert.match(html, /see <a href="https:\/\/example\.com\/x"[^>]*>https:\/\/example\.com\/x<\/a>\./);
});

test("markdown: script, javascript: links and raw HTML never render", () => {
  const { md } = H;
  for (const src of [
    "<script>alert(1)</script>",
    "[click](javascript:alert(1))",
    "[click](JavaScript:alert(1)) and javascript:alert(1)",
    '<img src=x onerror="alert(1)"> <a href="https://x">y</a>',
    '[x](https://example.com/"><script>alert(1)</script>)',
    "**<iframe src=https://example.com>**",
    "`</code><script>x</script>`",
    "```\n</code></pre><script>x</script>\n```",
    "\u0000 0\u0000 [a](data:text/html,<script>x</script>)",
  ]) {
    const html = md(src);
    tagsOk(html);
    assert.doesNotMatch(html, /<script|<img|<iframe|href="(?!https?:)|javascript:[^<]*"/i, src);
  }
  assert.equal(md("<b>x</b>"), "<p>&lt;b&gt;x&lt;/b&gt;</p>");
});

test("the page script parses", () => {
  const scripts = [...templateText.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 1);
  for (const code of scripts) new (require("node:vm").Script)(code, { filename: "template.html" });
});

test("events: status and reply reach signed-in browsers only, reload reaches every browser", async () => {
  const s = await server();
  try {
    const listen = headers => {
      const ac = new AbortController(), seen = [];
      const done = fetch(`${s.base}/events`, { headers, signal: ac.signal }).then(async r => {
        const reader = r.body.getReader();
        for (;;) { const { value, done: end } = await reader.read(); if (end) return; for (const m of new TextDecoder().decode(value).matchAll(/event: (\w+)/g)) seen.push(m[1]); }
      }).catch(() => {});
      return { seen, stop: () => { ac.abort(); return done; } };
    };
    const inn = listen({ cookie: `board_k=${s.token}` }), out = listen({});
    await new Promise(r => setTimeout(r, 300));
    const fb = path.join(s.root, "demo/audit/sample/feedback");
    fs.writeFileSync(path.join(fb, "status", "x.json"), JSON.stringify({ id: "x", state: "done", at: "2026-11-08T21:00:00Z" }));
    fs.writeFileSync(path.join(fb, "done", "x.json"), JSON.stringify({ id: "x", reply: "private reply", at: "2026-11-08T21:00:00Z" }));
    fs.writeFileSync(path.join(s.root, "demo/audit/sample/index.html"), "<p>new</p>");
    await new Promise(r => setTimeout(r, 900));
    await inn.stop(); await out.stop();
    assert.ok(inn.seen.includes("status") && inn.seen.includes("reply") && inn.seen.includes("reload"), inn.seen.join(","));
    assert.deepEqual(out.seen.filter(e => e !== "hello"), ["reload"]);
  } finally { s.stop(); }
});

// ---- audit ---------------------------------------------------------------------------------------------------------

// A stand-in `rig` on PATH: `ps --json` lists the running rigs, `queue list` the queue rows given here.
function fakeRig(root, { rigs = [], rows = [], fail = false } = {}) {
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(root, "rigs.json"), JSON.stringify(rigs));
  fs.writeFileSync(path.join(root, "rows.json"), JSON.stringify(rows));
  fs.writeFileSync(path.join(root, "rig-args.log"), "");
  fs.writeFileSync(path.join(bin, "rig"), `#!/bin/sh\necho "$*" >> "${root}/rig-args.log"\n${fail ? "exit 1\n" : ""}case "$1 $2" in\n  "ps --json") cat "${root}/rigs.json" ;;\n  "queue list") cat "${root}/rows.json" ;;\n  *) exit 1 ;;\nesac\n`);
  fs.chmodSync(path.join(bin, "rig"), 0o755);
  return `${bin}:${process.env.PATH}`;
}
const NOW = "2026-11-12T10:00:00";
const fresh = { title: "T", org: "o", project: "p", slug: "s", owner_seat: "lead-human@prig", updated: "2026-11-12 09:00",
  missions: [], decisions: [], sections: [] };
function audit(root, args, env = {}) {
  return run(["audit", ...args, "--json"], { OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_NOW: NOW, ...env });
}
const checks = r => JSON.parse(r.out).failures.map(f => f.check).sort();

test("re-anchoring: a note saved without its twin count holds its key only with no twin, no suffix and its old place", () => {
  const h = H.textHash, s2 = akey => ({ akey, anchor: "old label", quote: "", kind: "change", text: "t" });
  const doc = ps => blocksOf(docItems(ps, []));
  // A slice 2 note on the second of two twins (p3). After either twin is deleted the document reads the same, so the
  // one left is not evidence: the ordinal no longer matches, and the note detaches.
  const onTwin = s2(`doc:design/d-context/p3#${h("TBD")}`);
  assert.equal(H.reanchor(onTwin, doc(["P", "TBD", "TBD", "Q"])).state, "detached", "two twins now");
  assert.equal(H.reanchor(onTwin, doc(["P", "TBD", "Q"])).state, "detached", "one twin left");
  assert.equal(H.reanchor(s2(`doc:design/d-context/p2#${h("Only")}`), doc(["P", "Only", "Q"])).state, "kept", "no twins, its old place");
  assert.equal(H.reanchor(s2(`doc:design/d-context/p2#${h("Only")}`), doc(["New", "P", "Only", "Q"])).state, "detached", "its place moved: detached, never moved");
  // A note saved before this fix: an anchor with no twin count. It is checked against its neighbours.
  const v = doc(["Lead paragraph.", "TBD", "TBD", "Tail paragraph."]), i = v.findIndex(b => b.text === "TBD");
  const { twins, ...at } = H.noteAnchor(v, i, ""), older = { akey: v[i].key, anchor: v[i].label, quote: "", at, state: "kept" };
  assert.equal(twins, 2);
  assert.equal(H.reanchor(older, doc(["Lead paragraph.", "TBD", "Tail paragraph."])).state, "detached", "its twin deleted: the one left has other neighbours");
  assert.equal(H.reanchor({ ...older, akey: v[i + 1].key }, doc(["Lead paragraph.", "TBD", "Tail paragraph."])).state, "detached", "a suffixed key");
  const u = doc(["Lead paragraph.", "Unique.", "Tail paragraph."]), j = u.findIndex(b => b.text === "Unique."), { twins: _, ...ua } = H.noteAnchor(u, j, "");
  assert.equal(H.reanchor({ akey: u[j].key, anchor: u[j].label, quote: "", at: ua, state: "kept" }, u).state, "kept", "no twins, in place");
});

test("audit: a fresh, owned, small board that matches the queue passes", () => {
  const root = tmp(); put(root, "o/p/s", fresh);
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) });
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(JSON.parse(r.out).failures, []);
});

test("audit: a missing owner_seat fails", () => {
  const root = tmp(); put(root, "o/p/s", { ...fresh, owner_seat: "" });
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root) });
  assert.equal(r.code, 1);
  assert.deepEqual(checks(r), ["owner_seat"]);
});

test("audit: feedback left in inbox or unfinished in processing over 30 minutes fails; finished or recent passes", () => {
  const root = tmp(), d = put(root, "o/p/s", fresh), fb = path.join(d, "feedback");
  for (const sub of ["inbox", "processing", "status", "done"]) fs.mkdirSync(path.join(fb, sub), { recursive: true });
  const item = (sub, id, at) => fs.writeFileSync(path.join(fb, sub, `${id}.json`), JSON.stringify({ id, received_at: at }));
  item("inbox", "a-old", "2026-11-12T09:00:00");
  item("inbox", "b-new", "2026-11-12T09:50:00");
  item("processing", "c-stuck", "2026-11-09T09:00:00");
  item("processing", "d-done", "2026-11-09T09:00:00");
  fs.writeFileSync(path.join(fb, "done", "d-done.json"), JSON.stringify({ id: "d-done", reply: "ok" }));
  item("processing", "e-aborted", "2026-11-09T09:00:00");
  fs.writeFileSync(path.join(fb, "status", "e-aborted.json"), JSON.stringify({ id: "e-aborted", state: "aborted" }));
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) });
  assert.equal(r.code, 1);
  const msgs = JSON.parse(r.out).failures.filter(f => f.check === "feedback").map(f => f.message).join("\n");
  assert.match(msgs, /a-old/); assert.match(msgs, /c-stuck/);
  assert.doesNotMatch(msgs, /b-new|d-done|e-aborted/);
});

test("audit: notes sent as detached in unfinished feedback are counted per document and for the index, as their state at Send, without failing", () => {
  const root = tmp(), d = put(root, "o/p/s", fresh), fb = path.join(d, "feedback");
  for (const sub of ["inbox", "processing", "done"]) fs.mkdirSync(path.join(fb, sub), { recursive: true });
  const n = (state, key) => ({ id: "n", kind: "change", anchor: "A", quote: "", text: "t", key, state });
  const item = (sub, id, notes) => fs.writeFileSync(path.join(fb, sub, `${id}.json`), JSON.stringify({ id, received_at: "2026-11-12T09:50:00", notes }));
  item("inbox", "a", [n("detached", "doc:design/d-x/p#0123abcd"), n("detached", "doc:design/p#0123abce"), n("moved", "doc:design/p#0123abcf"), n("detached", "doc:other/p#0123abcd")]);
  item("processing", "b", [n("detached", "doc:design/p#0123abcd"), n("detached")]);
  item("processing", "c", [n("detached", "doc:design/p#0123abcd"), n("detached"), n("kept")]);
  fs.writeFileSync(path.join(fb, "done", "c.json"), JSON.stringify({ id: "c", reply: "ok" }));
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) });
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(JSON.parse(r.out).notes, ["o/p/s: doc design: 3 notes detached in unfinished feedback (the state when sent)", "o/p/s: doc other: 1 note detached in unfinished feedback (the state when sent)",
    "o/p/s: index: 1 note detached in unfinished feedback (the state when sent)"], "a detached note with no document key is an index note; done batches are not counted");
});

test("check: a document header needs id, type and status from their lists; render still draws a bad one as a draft", () => {
  const root = tmp(), bin = fakePandoc(root), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: bin };
  const head = lines => `---\n${lines.join("\n")}\n---\n# Heading\n`;
  const src = {
    good: head(["id: good", 'title: "Good: a title"', "type: adr", "status: agreed", "stage: M2", "publish: wiki team-wiki page 123 # kept for export"]),
    none: "# No header\n", badtype: head(["id: badtype", "type: memo", "status: draft"]), badstatus: head(["id: badstatus", "type: idea", "status: final"]),
    mismatch: head(["id: other", "type: idea", "status: draft"]), unknownkey: head(["id: unknownkey", "type: idea", "status: draft", "owner: x"]),
    list: head(["id: list", "type: idea", "status: draft", "tags: [a, b]"]), missing: head(["id: missing"]), dup: head(["id: dup", "type: idea", "status: draft", "status: agreed"]),
  };
  const d = put(root, "demo/audit/heads", { ...fixture, docs: Object.keys(src).map(id => ({ id, src: `${id}.md` })) });
  for (const [id, s] of Object.entries(src)) fs.writeFileSync(path.join(d, `${id}.md`), s);
  const c = run(["check", d], env);
  assert.equal(c.code, 1, c.out);
  for (const m of ["doc none: no header (a --- block with id, type and status)", "doc badtype: unknown type memo", "doc badstatus: unknown status final",
    "doc mismatch: header id is other, the docs entry says mismatch", "doc unknownkey: unknown header key owner", "doc list: header tags is not a single value",
    "doc missing: header has no type", "doc missing: header has no status", "doc dup: header key status is given twice"]) assert.ok(c.out.includes(m), m);
  assert.doesNotMatch(c.out, /doc good:/);
  assert.match(c.out, /check: 9 problem\(s\)/);
  const r = run(["render", d], env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /board: doc badtype: unknown type memo/);
  const docs = Object.fromEntries(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs.map(x => [x.id, x]));
  assert.deepEqual(docs.good, { id: "good", title: "Good: a title", href: "doc-good.html", type: "adr", status: "agreed", stage: "M2" });
  assert.deepEqual([docs.none.type, docs.none.status, docs.badstatus.status, docs.badtype.type], ["", "draft", "draft", ""], "a bad header renders as an untyped draft");
  assert.equal(embedded(docPage(d, "good")).doc.status, "agreed");
});

test("audit: an agreed document fails with an open question or an open or detached sent note; other statuses never; no renderer fails closed", needsPandoc, () => {
  const root = tmp(), head = (id, status) => `---\nid: ${id}\ntype: design\nstatus: ${status}\n${status === "published" ? "published: 2026-12-17 https://example.com/pull/1\n" : ""}---\n`;
  const qs = fs.readFileSync(path.join(dir, "fixtures", "questions.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, ""), plain = "# Plain\n\nNothing open here.\n";
  const all = { draft: ["draft", qs], review: ["review", qs], published: ["published", qs], superseded: ["superseded", qs],
    clean: ["agreed", plain], asks: ["agreed", qs], noted: ["agreed", plain], lost: ["agreed", plain], gone: ["agreed", plain] };
  const list = ids => ids.map(id => ({ id, src: `${id}.md` }));
  const d = put(root, "o/p/s", { ...fresh, docs: list(Object.keys(all)) });
  for (const [id, [st, body]] of Object.entries(all)) fs.writeFileSync(path.join(d, `${id}.md`), head(id, st) + body);
  const fb = path.join(d, "feedback"), w = (sub, f, v) => fs.writeFileSync(path.join(fb, sub, f), JSON.stringify(v));
  for (const sub of ["inbox", "processing", "status", "done"]) fs.mkdirSync(path.join(fb, sub), { recursive: true });
  const n = (doc, state) => ({ id: "n", kind: "change", anchor: "A", quote: "", text: "t", key: `doc:${doc}/p#0123abcd`, state });
  const batch = (id, notes) => ({ id, received_at: "2026-11-12T09:50:00", notes });
  w("inbox", "a.json", batch("a", [n("noted", "kept"), n("draft", "kept"), n("review", "detached")]));
  w("processing", "b.json", batch("b", [n("lost", "detached")]));
  w("processing", "c.json", batch("c", [n("clean", "kept"), n("clean", "detached")])); w("done", "c.json", { id: "c", reply: "ok" });
  w("processing", "e.json", batch("e", [n("gone", "kept"), n("gone", "edited"), n("review", "kept")])); w("status", "e.json", { id: "e", state: "aborted" }); w("done", "e.json", { id: "e", reply: "(aborted)" });
  const withPandoc = { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) }, rigOnly = { PATH: path.join(root, "bin") };
  const r = audit(root, ["o/p/s"], withPandoc), out = JSON.parse(r.out);
  assert.equal(r.code, 1, r.err);
  assert.deepEqual(checks(r), ["doc_agreed", "doc_agreed", "doc_agreed"]);
  assert.deepEqual(out.failures.map(f => f.message), ["doc asks is agreed with 3 open questions", "doc noted is agreed with 1 open note", "doc lost is agreed with 1 detached note"],
    "draft, review, published and superseded never fail; a finished batch is not open; aborted notes are not open");
  assert.deepEqual(out.notes, ["o/p/s: doc review: 1 note detached in unfinished feedback (the state when sent)", "o/p/s: doc lost: 1 note detached in unfinished feedback (the state when sent)",
    "o/p/s: doc gone: 2 notes from an unfinished send never applied: send them again or drop them"], "aborted notes are named for agreed documents only, from aborted sends only");
  put(root, "o/p/s", { ...fresh, docs: list(["draft", "review", "published", "superseded", "clean", "gone"]) });
  assert.equal(audit(root, ["o/p/s"], withPandoc).code, 0, "the clean set passes");
  const closed = audit(root, ["o/p/s"], rigOnly), msgs = JSON.parse(closed.out).failures.map(f => f.message);
  assert.equal(closed.code, 1, closed.out + closed.err);
  assert.deepEqual(msgs, ["doc clean is agreed, but its questions cannot be checked: pandoc is not installed", "doc gone is agreed, but its questions cannot be checked: pandoc is not installed"], "without a renderer an agreed document fails closed");
});

test("audit: a note key naming __proto__ or constructor counts like any other id", needsPandoc, () => {
  const root = tmp(), plain = "# Plain\n\nNothing open here.\n";
  const d = put(root, "o/p/s", { ...fresh, docs: ["constructor", "clean"].map(id => ({ id, src: `${id}.md` })) });
  for (const id of ["constructor", "clean"]) fs.writeFileSync(path.join(d, `${id}.md`), `---\nid: ${id}\ntype: design\nstatus: agreed\n---\n${plain}`);
  const fb = path.join(d, "feedback");
  for (const sub of ["inbox", "processing", "status"]) fs.mkdirSync(path.join(fb, sub), { recursive: true });
  const n = (key, state) => ({ id: "n", kind: "change", anchor: "A", quote: "", text: "t", key, state });
  fs.writeFileSync(path.join(fb, "inbox", "a.json"), JSON.stringify({ id: "a", received_at: "2026-11-12T09:50:00",
    notes: [n("doc:__proto__/p#00000000", "kept"), n("doc:__proto__/p#00000001", "detached"), n("doc:constructor/p#00000000", "kept"), n("doc:toString/p#00000000", "detached")] }));
  fs.writeFileSync(path.join(fb, "processing", "b.json"), JSON.stringify({ id: "b", received_at: "2026-11-12T09:50:00", notes: [n("doc:__proto__/p#00000002", "kept"), n("doc:constructor/p#00000001", "kept")] }));
  fs.writeFileSync(path.join(fb, "status", "b.json"), JSON.stringify({ id: "b", state: "aborted" }));
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) }), out = JSON.parse(r.out);
  assert.equal(r.code, 1, r.err);
  assert.deepEqual(out.failures.map(f => f.message), ["doc constructor is agreed with 1 open note"], "the constructor document's own note fails it; the clean one passes");
  assert.deepEqual(out.notes, ["o/p/s: doc __proto__: 1 note detached in unfinished feedback (the state when sent)", "o/p/s: doc toString: 1 note detached in unfinished feedback (the state when sent)",
    "o/p/s: doc constructor: 1 note from an unfinished send never applied: send them again or drop them"]);
});

test("audit: updated over 24h fails only while the owner's rig is running", () => {
  const root = tmp(); put(root, "o/p/s", { ...fresh, updated: "2026-11-10 09:00" });
  assert.deepEqual(checks(audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }] }) })), ["stale"]);
  assert.equal(audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [{ name: "prig", status: "stopped" }] }) }).code, 0);
  assert.equal(audit(root, ["o/p/s"], { PATH: fakeRig(root, { rigs: [] }) }).code, 0);
});

test("audit: section words over the cap in the boards root config fail; the default cap is 3000", () => {
  const root = tmp();
  put(root, "o/p/s", { ...fresh, sections: [{ id: "a", title: "A", html: `<p>${"word ".repeat(40)}</p>` }, { id: "b", title: "B", html: "<b>ten more</b> words here" }] });
  const path_ = fakeRig(root);
  assert.equal(audit(root, ["o/p/s"], { PATH: path_ }).code, 0, "44 words, default cap");
  fs.writeFileSync(path.join(root, ".board-config.json"), JSON.stringify({ section_words_max: 40 }));
  const r = audit(root, ["o/p/s"], { PATH: path_ });
  assert.deepEqual(checks(r), ["section_words"]);
  assert.match(JSON.parse(r.out).failures[0].message, /44 words.*cap 40/);
});

test("audit: open decisions must match the project's open operator rows, by project tag or summary prefix", () => {
  const root = tmp();
  put(root, "o/p/s", { ...fresh, decisions: [{ id: "Q1", status: "decide" }, { id: "C1", status: "accepted" }, { id: "Q0", status: "superseded" }] });
  const rows = [
    { qitemId: "q1", destinationSession: "op@external", state: "pending", tags: ["project:o.p"], summary: "anything" },
    { qitemId: "q2", destinationSession: "op@external", state: "pending", tags: [], summary: "P S3: pick one" },
    { qitemId: "q3", destinationSession: "op@external", state: "pending", tags: [], summary: "p-other: not this project" },
    { qitemId: "q4", destinationSession: "lead-owner@prig", state: "pending", tags: ["project:o.p"], summary: "a seat row" },
    { qitemId: "q5", destinationSession: "op@external", state: "done", tags: ["project:o.p"], summary: "closed" },
  ];
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { rows }) });
  assert.deepEqual(checks(r), ["decisions"]);
  assert.match(JSON.parse(r.out).failures[0].message, /1 open decision.*2 open operator row.*q1.*q2/);
  const match = rows.slice(0, 1);
  assert.equal(audit(root, ["o/p/s"], { PATH: fakeRig(root, { rows: match }) }).code, 0);
});

test("audit: a Decide ask must link to an open decision row or a document's question cards", () => {
  const root = tmp();
  const needs = [{ text: "Decide: rebuild?", href: "#dec-Q1" }, { text: "Decide: four cards", href: "doc-design.html" }, { text: "Do: merge it", href: "#s1" }];
  put(root, "o/p/s", { ...fresh, needs, decisions: [{ id: "Q1", status: "decide" }] });
  assert.deepEqual(checks(audit(root, ["o/p/s"], { PATH: fakeRig(root, { rows: [{ qitemId: "q1", destinationSession: "op@external", state: "pending", tags: ["project:o.p"] }] }) })), []);
  put(root, "o/p/s", { ...fresh, needs: [{ text: "Decide: send it?", href: "#s1" }] });
  assert.deepEqual(checks(audit(root, ["o/p/s"], { PATH: fakeRig(root) })), ["needs_decision"]);
});

test("audit: the operator rows come from the queue host given, and a rig failure skips the rig checks with a note", () => {
  const root = tmp(); put(root, "o/p/s", fresh);
  const p = fakeRig(root);
  audit(root, ["o/p/s"], { PATH: p, OPENRIG_OPERATOR_QUEUE_HOST: "host-q" });
  assert.match(fs.readFileSync(path.join(root, "rig-args.log"), "utf8"), /queue list -A --json --limit \d+ --host host-q/);
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root, { fail: true }) });
  assert.equal(r.code, 0);
  assert.match(JSON.parse(r.out).notes.join("\n"), /rig.*skipped/);
});

test("audit --all covers every board; render warns on a failure and still writes the page", () => {
  const root = tmp(); put(root, "o/p/s", fresh); put(root, "o/q/t", { ...fresh, project: "q", owner_seat: "" });
  const env = { OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_NOW: NOW, PATH: fakeRig(root) };
  const all = run(["audit", "--all", "--json"], env);
  assert.equal(all.code, 1);
  assert.deepEqual(JSON.parse(all.out).failures.map(f => f.board), ["o/q/t"]);
  const r = run(["render", "o/q/t"], env);
  assert.equal(r.code, 0);
  assert.match(r.err, /audit: o\/q\/t: owner_seat/);
  assert.ok(fs.existsSync(path.join(root, "o", "q", "t", "index.html")));
});

test("render warns on the local checks only and never calls rig", () => {
  const root = tmp(), d = put(root, "o/p/s", { ...fresh, owner_seat: "", updated: "2026-11-01 09:00", decisions: [{ id: "Q1", status: "decide" }] });
  const env = { OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_NOW: NOW, PATH: fakeRig(root, { rigs: [{ name: "prig", status: "running" }], fail: true }) };
  const r = run(["render", "o/p/s"], env);
  assert.equal(r.code, 0, r.err);
  assert.equal(fs.readFileSync(path.join(root, "rig-args.log"), "utf8"), "", "render made no rig call");
  assert.match(r.err, /audit: o\/p\/s: owner_seat/);
  assert.doesNotMatch(r.err, /stale|decisions|rig.*skipped/);
  assert.ok(fs.existsSync(path.join(d, "index.html")));
});

test("render never runs doc_agreed: no second pandoc run and no warning, with or without pandoc", () => {
  const root = tmp(), qs = fs.readFileSync(path.join(dir, "fixtures", "questions.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const d = put(root, "o/p/s", { ...fresh, docs: [{ id: "asks", src: "asks.md" }] });
  fs.writeFileSync(path.join(d, "asks.md"), `---\nid: asks\ntype: design\nstatus: agreed\n---\n${qs}`);
  const bin = fakeRig(root), env = { OPENRIG_BOARDS_ROOT: root, OPENRIG_BOARDS_NOW: NOW };
  for (const PATH of [`${bin}:${process.env.PATH}`, bin]) {
    const r = run(["render", "o/p/s"], { ...env, PATH });
    assert.equal(r.code, 0, r.err);
    assert.doesNotMatch(r.err, /doc_agreed/, PATH === bin ? "without pandoc" : "with pandoc");
  }
  if (hasPandoc) assert.match(audit(root, ["o/p/s"], { PATH: `${bin}:${process.env.PATH}` }).out, /doc asks is agreed with 3 open questions/, "audit still checks it");
});

test("a header key named like an Object method (constructor, toString, hasOwnProperty) is only an unknown key, never a repeat", () => {
  const { docHeader } = require("../markdown.cjs");
  const h = docHeader("---\nid: a\nconstructor: x\ntoString: y\nhasOwnProperty: w\n__proto__: z\n---\nBody\n");
  assert.deepEqual(h.problems, ['header line is not "key: value": __proto__: z'], "a key starts with a letter, so __proto__ never reaches the map");
  assert.deepEqual({ ...h.header }, { id: "a", constructor: "x", toString: "y", hasOwnProperty: "w" });
  assert.equal(Object.getPrototypeOf(h.header), null);
  const root = tmp(), d = put(root, "o/p/s", { ...fresh, docs: [{ id: "a", src: "a.md" }] });
  fs.writeFileSync(path.join(d, "a.md"), "---\nid: a\ntype: adr\nstatus: draft\nconstructor: x\n---\n# A\n");
  const r = run(["check", "o/p/s"], { OPENRIG_BOARDS_ROOT: root });
  assert.match(r.err + r.out, /doc a: unknown header key constructor/);
  assert.doesNotMatch(r.err + r.out, /given twice/);
});

test("audit: a feedback file gone between listing and reading is skipped, and the other checks still run", () => {
  const root = tmp(), d = put(root, "o/p/s", { ...fresh, owner_seat: "" }), inbox = path.join(d, "feedback", "inbox");
  fs.mkdirSync(inbox, { recursive: true });
  fs.symlinkSync(path.join(inbox, "moved-away.json.gone"), path.join(inbox, "vanished.json")); // readdir lists it; read and stat find nothing
  const r = audit(root, ["o/p/s"], { PATH: fakeRig(root) });
  assert.deepEqual(checks(r), ["owner_seat"], r.out);
});

test("audit: the queue listing asks for every row, not the CLI's default 100", () => {
  const root = tmp(); put(root, "o/p/s", fresh);
  audit(root, ["o/p/s"], { PATH: fakeRig(root) });
  assert.match(fs.readFileSync(path.join(root, "rig-args.log"), "utf8"), /queue list -A --json --limit \d{4,}/);
});

test("new: each template starts a listed draft that renders and passes check; in review its TODO lines fail check; refusals change nothing", needsPandoc, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, d = put(root, "o/p/s", { ...fresh, docs: [] });
  const types = ["idea", "research", "design", "adr", "decision-sheet", "digest"];
  for (const t of types) { const r = run(["new", "o/p/s", t, `d-${t}`, "--title", `A "${t}"\\ note`], env); assert.equal(r.code, 0, r.err); }
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "board.json"), "utf8")).docs, types.map(t => ({ id: `d-${t}`, src: `d-${t}.md` })));
  const index = Object.fromEntries(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs.map(x => [x.id, x]));
  for (const t of types) {
    const text = fs.readFileSync(path.join(d, `d-${t}.md`), "utf8");
    assert.ok(text.split("\n").filter(l => l.trim()).length <= 30, `${t}: at most 30 lines with text`);
    assert.deepEqual([index[`d-${t}`].title, index[`d-${t}`].type, index[`d-${t}`].status], [`A "${t}"\\ note`, t, "draft"]);
    assert.ok(!embedded(docPage(d, `d-${t}`)).doc.fallback, `${t} renders`);
  }
  assert.equal(index["d-adr"].questions.length, 1, "the ADR asks for the yes");
  assert.equal(index["d-decision-sheet"].questions.length, 2);
  assert.equal(run(["check", d], env).code, 0, "drafts may hold TODO lines");
  const design = path.join(d, "d-design.md"), todos = fs.readFileSync(design, "utf8").split("\n").filter(l => l.includes("TODO:")).length;
  fs.writeFileSync(design, fs.readFileSync(design, "utf8").replace("status: draft", "status: review") + "\n```\nTODO: in code, not counted\n```\n");
  const c = run(["check", d], env);
  assert.equal(c.code, 1);
  assert.match(c.out, new RegExp(`doc d-design: ${todos} TODO lines left from the template\n`));
  fs.writeFileSync(design, fs.readFileSync(design, "utf8").replace(/TODO: (?!in code)/g, ""));
  assert.equal(run(["check", d], env).code, 0, "filled in, it passes");
  const before = fs.readFileSync(path.join(d, "board.json"), "utf8");
  fs.writeFileSync(path.join(d, "stray.md"), "mine\n");
  for (const [args, msg] of [[["spec", "x"], /no template for type spec/], [["memo", "x"], /no template for type memo/], [["idea", "Bad"], /is not lowercase/],
    [["idea", "d-adr"], /doc d-adr is already listed/], [["idea", "stray"], /stray\.md exists/], [["idea", "ideas"], /add an idea with board\.cjs idea/]]) {
    const r = run(["new", "o/p/s", ...args], env);
    assert.equal(r.code, 2, args.join(" ")); assert.match(r.err, msg);
  }
  assert.equal(fs.readFileSync(path.join(d, "board.json"), "utf8"), before);
  assert.equal(fs.readFileSync(path.join(d, "stray.md"), "utf8"), "mine\n");
});

test("idea: the words come from the stored note or chat, once per source; --text only for chat and only the operator's words", () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: fakePandoc(root) }, d = put(root, "o/p/s", { ...fresh, docs: [] });
  const fb = path.join(d, "feedback"), b = "2026-12-17T14-20-00-000Z-aa11bb", ideas = path.join(d, "ideas.md"), today = new Date().toISOString().slice(0, 10);
  for (const sub of ["inbox", "processing"]) fs.mkdirSync(path.join(fb, sub), { recursive: true });
  fs.writeFileSync(path.join(fb, "inbox", `${b}.json`), JSON.stringify({ id: b, received_at: "2026-12-17T14:20:00Z",
    notes: [{ id: "n1", kind: "idea", anchor: "Design: Context", quote: "", text: "Retry budget per partner,\n\tnot a global one." }, { id: "n2", kind: "idea", anchor: "", quote: "", text: "  " }] }));
  fs.writeFileSync(path.join(fb, "inbox", "c1.json"), JSON.stringify({ id: "c1", kind: "chat", text: "Looks good.\nIdea: show the budget on the board." }));
  const idea = (...a) => run(["idea", "o/p/s", ...a], env), item = "- Retry budget per partner, not a global one.\n  - Date: " + today + `\n  - From: note n1 in feedback ${b}, on Design: Context\n  - Status: new\n`;
  const r = idea("--feedback", b, "--note", "n1");
  assert.equal(r.code, 0, r.err);
  assert.equal(fs.readFileSync(ideas, "utf8"), "---\nid: ideas\ntitle: Ideas\ntype: idea\nstatus: draft\n---\n\n# Ideas\n\nIdeas from notes and the board chat, oldest first. The seat adds each one with `board.cjs idea`.\n\n" + item);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "board.json"), "utf8")).docs, [{ id: "ideas", src: "ideas.md" }]);
  const once = fs.readFileSync(ideas, "utf8");
  assert.match(idea("--feedback", b, "--note", "n1").out, /already in ideas\.md: Retry budget/);
  fs.renameSync(path.join(fb, "inbox", `${b}.json`), path.join(fb, "processing", `${b}.json`));
  assert.equal(idea("--feedback", b, "--note", "n1").code, 0, "the batch after the bridge moved it");
  assert.equal(fs.readFileSync(ideas, "utf8"), once, "one item per source");
  for (const [args, msg] of [[["--feedback", b, "--note", "n1", "--text", "other words"], /--text is for --chat only/], [["--feedback", b], /needs --note/],
    [["--feedback", b, "--note", "n9"], /has no note n9/], [["--feedback", b, "--note", "n2"], /has no words/], [["--feedback", "../x", "--note", "n1"], /not a feedback id/],
    [["--feedback", "c1", "--note", "n1"], /is a chat message/], [["--chat", b], /is a notes batch/], [["--chat", "c1", "--text", "Show the budget"], /--text is not in chat c1/],
    [["--chat", "c2"], /is not in feedback\/inbox or feedback\/processing/], [[], /usage/]]) {
    const x = idea(...args);
    assert.equal(x.code, 2, args.join(" ")); assert.match(x.err, msg);
  }
  assert.equal(fs.readFileSync(ideas, "utf8"), once, "refusals write nothing");
  assert.equal(idea("--chat", "c1", "--text", "show the budget\non the board.").code, 0);
  assert.equal(fs.readFileSync(ideas, "utf8"), once + `- show the budget on the board.\n  - Date: ${today}\n  - From: chat c1\n  - Status: new\n`);
  assert.equal(run(["check", d], env).code, 0);
  assert.equal(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs[0].fresh, 2);
  fs.writeFileSync(ideas, fs.readFileSync(ideas, "utf8").replace("  - Status: new\n", "  - Status: dropped: said in the chat too\n"));
  assert.equal(run(["render", "o/p/s"], env).code, 0);
  assert.equal(embedded(fs.readFileSync(path.join(d, "index.html"), "utf8")).rendered.docs[0].fresh, 1, "only new ideas are counted");
});

test("check: the ideas document keeps its row shape, one item per source, and links taken-up ideas to listed documents", () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: fakePandoc(root) };
  const d = put(root, "o/p/s", { ...fresh, docs: [{ id: "ideas", src: "ideas.md" }, { id: "d1", src: "d1.md" }] });
  fs.writeFileSync(path.join(d, "d1.md"), "---\nid: d1\ntype: idea\nstatus: draft\n---\n# D1\n");
  const row = (words, date, from, status) => `- ${words}\n  - Date: ${date}\n  - From: ${from}\n  - Status: ${status}\n`;
  fs.writeFileSync(path.join(d, "ideas.md"), "---\nid: ideas\ntype: idea\nstatus: draft\n---\n\n# Ideas\n\nIntro.\n\n" + [
    "- no fields\n", row("bad date", "2026-02-30", "chat c9", "new"), row("bad from", "2026-12-17", "somewhere", "new"), row("bad status", "2026-12-17", "chat c10", "maybe"),
    row("taken unlisted", "2026-12-17", "chat c11", "taken up: [X](doc-nope.html)"), row("dropped no reason", "2026-12-17", "chat c12", "dropped:"),
    row("same source", "2026-12-17", "chat c9", "new"), row("Bad  Date", "2026-12-17", "chat c13", "taken up: [D1](doc-d1.html)"),
    row("fine", "2026-12-17", "note n1 in feedback f1, on the board", "dropped: said twice"), "stray paragraph\n"].join(""));
  const c = run(["check", d], env);
  assert.equal(c.code, 1);
  assert.deepEqual(c.out.split("\n").filter(l => l.startsWith("ideas line")), [
    "ideas line 11: the idea has no Date line next", "ideas line 12: Date 2026-02-30 is not a date (YYYY-MM-DD)",
    "ideas line 16: From is not \"note <id> in feedback <id>, on <where>\" or \"chat <id>\"",
    "ideas line 20: Status is not \"new\", \"taken up: [<title>](doc-<id>.html)\" or \"dropped: <why>\"",
    "ideas line 24: taken up links to doc nope, which the board does not list", "ideas line 28: dropped needs a reason (dropped: <why>)",
    "ideas line 44: not part of an idea (- <words>, then Date, From and Status)",
    "ideas line 32: the same source as line 12 (chat c9)", "ideas line 36: the same words as line 12; drop one with a reason"]);
});

test("idea: runs at once each land, once; a stale lock is taken over, a live one waited on, and a refusal releases it", async () => {
  const { spawn } = require("node:child_process");
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: fakePandoc(root) }, d = put(root, "o/p/s", { ...fresh, docs: [] });
  const b = "2026-12-17T15-00-00-000Z-cc22dd", lock = path.join(d, ".board-write.lock"), ideas = path.join(d, "ideas.md"), N = 8;
  fs.mkdirSync(path.join(d, "feedback", "inbox"), { recursive: true });
  fs.writeFileSync(path.join(d, "feedback", "inbox", `${b}.json`), JSON.stringify({ id: b, received_at: "2026-12-17T15:00:00Z",
    notes: Array.from({ length: N + 2 }, (_, i) => ({ id: `n${i}`, kind: "idea", anchor: "the board", quote: "", text: `Idea number ${i}.` })) }));
  const go = note => new Promise(ok => { const p = spawn(process.execPath, [board, "idea", "o/p/s", "--feedback", b, "--note", note], { env: { PATH: process.env.PATH, ...env } });
    let err = ""; p.stderr.on("data", c => { err += c; }); p.on("close", code => ok({ code, err })); });
  const ids = Array.from({ length: N }, (_, i) => `n${i}`);
  for (const r of await Promise.all(ids.map(go))) assert.equal(r.code, 0, r.err);
  const words = () => parseIdeasFile(ideas).map(it => it.words).sort();
  assert.deepEqual(words(), ids.map(i => `Idea number ${i.slice(1)}.`).sort(), "every run at once lands");
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "board.json"), "utf8")).docs, [{ id: "ideas", src: "ideas.md" }]);
  const once = fs.readFileSync(ideas, "utf8");
  for (const r of await Promise.all(ids.map(go))) assert.equal(r.code, 0, r.err);
  assert.equal(fs.readFileSync(ideas, "utf8"), once, "a repeat adds nothing");
  assert.equal(fs.existsSync(lock), false, "the lock is released");
  fs.writeFileSync(lock, "999999 0"); const old = new Date(Date.now() - 60000); fs.utimesSync(lock, old, old);
  const stale = await go(`n${N}`);
  assert.equal(stale.code, 0, stale.err);
  assert.match(stale.err, /took over a lock left \d+ s ago by a run that did not finish/);
  fs.writeFileSync(lock, "999999 1");
  const waiting = go(`n${N + 1}`);
  await new Promise(r => setTimeout(r, 400));
  assert.equal(parseIdeasFile(ideas).length, N + 1, "a live lock holds the run back");
  fs.rmSync(lock);
  assert.equal((await waiting).code, 0);
  assert.equal(parseIdeasFile(ideas).length, N + 2);
  assert.equal((await new Promise(ok => spawn(process.execPath, [board, "idea", "o/p/s", "--feedback", b, "--note", "nope"], { env: { PATH: process.env.PATH, ...env } }).on("close", ok))), 2);
  assert.equal(fs.existsSync(lock), false, "a refusal releases the lock");
  assert.deepEqual(fs.readdirSync(d).filter(f => /\.(tmp|stale)$/.test(f)), [], "no temp or stale files are left");
});

// A synthetic projects root for the export guard: the board's own org, another org with a person, and nothing real.
function projectsRoot(root) {
  const p = path.join(root, "projects");
  for (const [org, name] of [["demo", "Demo Works"], ["zenith", "Zenith Labs"]]) {
    fs.mkdirSync(path.join(p, "orgs", org), { recursive: true });
    fs.writeFileSync(path.join(p, "orgs", org, "org.yaml"), `id: ${org}\nname: ${name}\n`);
  }
  fs.writeFileSync(path.join(p, "orgs", "zenith", "contacts.yaml"), "contacts:\n  jroe:\n    name: Jane Roe\n");
  return p;
}
// A token shape gitleaks finds, built here so no literal secret sits in the repo.
const fakeToken = () => ["gh", "p_", "Zq8Lm2Rt5Vx9", "Bn4Kd7Hs1Jf3", "Gw6Pc0Ya2Ue5Q"].join("");
const exportBoard = (root, docs) => {
  const d = put(root, "demo/audit/sample", { ...fixture, docs: Object.keys(docs).map(id => ({ id, src: `${id}.md` })) });
  for (const [id, [status, body]] of Object.entries(docs)) fs.writeFileSync(path.join(d, `${id}.md`), `---\nid: ${id}\ntype: adr\nstatus: ${status}\n---\n${body}`);
  return d;
};
const settled = `# Retry budget ADR

Read [the guide](https://example.com/guide), [the notes](doc-notes.html), [write](mailto:team), [Rollout](#rollout) and ![a chart](chart.png).

Demo Works owns this.

## Agreed?

:::question
Do we take this decision?

- [x] Yes, as written
- [ ] Not yet

Answered: Jane Roe, 2026-12-17
:::

:::question-text
What should the note say?

Answer: We pause retries per partner.
Answered: jane@example.org, 2026-12-16
:::

## Rollout

Done.
`;

test("export: an agreed or published document becomes one standalone file: no script, nothing loaded, decisions without who, safe links only", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root);
  const d = exportBoard(root, { adr: ["agreed", settled], pub: ["published", "Shipped.\n"] });
  const r = run(["export", "demo/audit/sample", "adr", "--html", "--root", p], env);
  assert.equal(r.code, 0, r.err);
  const html = fs.readFileSync(path.join(d, "export-adr.html"), "utf8");
  assert.match(r.out, /exported doc adr: .*export-adr\.html/);
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">/);
  assert.doesNotMatch(html, /<script|<img|<iframe|<link|@import|url\(|src=/i, "nothing that runs or loads");
  assert.deepEqual([...html.matchAll(/href="([^"]*)"/g)].map(m => m[1]), ["https://example.com/guide", "#d-rollout"], "http(s) and # links only");
  assert.match(html, /<p>Read <a href="https:\/\/example\.com\/guide">the guide<\/a>, the notes, write, <a href="#d-rollout">Rollout<\/a> and Image: a chart\.<\/p>/);
  assert.match(html, /<h1 id="d-retry-budget-adr">Retry budget ADR<\/h1>\n<p class="meta">adr · agreed · updated 2026-11-08 10:30<\/p>/);
  const rows = [...html.matchAll(/<tr>\n<td>([\s\S]*?)<\/td>\n<td>([\s\S]*?)<\/td>\n<td>([\s\S]*?)<\/td>\n<\/tr>/g)].map(m => m.slice(1));
  assert.deepEqual(rows, [["Do we take this decision?", "Yes, as written", "2026-12-17"], ["What should the note say?", "We pause retries per partner.", "2026-12-16"]]);
  assert.doesNotMatch(html, /Jane|jane@|qcard|Answered/, "who answered is left out, and so are the cards");
  const tables = html.match(/<table\b[^>]*>/g) || [];
  assert.deepEqual(tables, ['<table class="decisions">']);
  assert.equal((html.match(/<div class="wide">\n<table class="decisions">/g) || []).length, tables.length, "every decisions table sits in div.wide");
  const out = path.join(root, "elsewhere", "pub.html"); fs.mkdirSync(path.dirname(out));
  assert.equal(run(["export", "demo/audit/sample", "pub", "--html", "--out", out, "--root", p], env).code, 0, "published exports, --out puts it elsewhere");
  assert.match(fs.readFileSync(out, "utf8"), /<title>pub<\/title>[\s\S]*<main>\n<h1>pub<\/h1>\n<p class="meta">adr · published · updated [^<]+<\/p>\n<p>Shipped\.<\/p>/, "no heading of its own: the title is added");
  assert.deepEqual(fs.readdirSync(d).filter(f => /tmp$/.test(f)), []);
});

test("export: the title shows once: a document's own heading is kept wherever it is, and only a document without one gets it", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root);
  const d = exportBoard(root, { first: ["agreed", "# First\n\nBody.\n"], later: ["agreed", "Some prose first.\n\n# Later heading\n\nBody.\n"], none: ["agreed", "Only prose.\n"] });
  const main = id => { assert.equal(run(["export", "demo/audit/sample", id, "--html", "--root", p], env).code, 0); return fs.readFileSync(path.join(d, `export-${id}.html`), "utf8").match(/<main>\n([\s\S]*?)\n*<\/main>/)[1] + "\n"; };
  const meta = () => `<p class="meta">adr · agreed · updated ${fixture.updated}</p>`;
  assert.equal(main("first"), `<h1 id="d-first">First</h1>\n${meta()}\n<p>Body.</p>\n`);
  assert.equal(main("later"), `${meta()}\n<p>Some prose first.</p>\n<h1 id="d-later-heading">Later heading</h1>\n<p>Body.</p>\n`);
  assert.equal(main("none"), `<h1>none</h1>\n${meta()}\n<p>Only prose.</p>\n`);
});

test("export: a secret, another org, a person, an email, a private path or host refuses it, line by line, never printing the secret", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root), token = fakeToken();
  const d = exportBoard(root, { adr: ["agreed", `# ADR\n\nPlain line.\nZenith Labs runs it.\nAsk Jane about it.\nMail ops@example.org or see /Users/someone/notes.\nHost box.example.ts.net\nkey = "${token}"\nDemo Works is ours.\n`] });
  const r = run(["export", "demo/audit/sample", "adr", "--html", "--root", p], env);
  assert.equal(r.code, 1, r.err);
  assert.deepEqual(r.err.trim().split("\n"), [
    "export refused: adr.md:13:2: secret (gitleaks generic-api-key)", "export refused: adr.md:13:9: secret (gitleaks github-pat)",
    'export refused: adr.md:9: org "Zenith Labs"', 'export refused: adr.md:10: person "Jane"', "export refused: adr.md:11: /Users/", "export refused: adr.md:11: email",
    "export refused: adr.md:12: tailnet host", "export refused: 7 problem(s); nothing written"]);
  for (let i = 0; i + 8 <= token.length; i++) assert.ok(!(r.out + r.err).includes(token.slice(i, i + 8)), "no part of the secret is printed");
  assert.deepEqual(fs.readdirSync(d).filter(f => /export|tmp$/.test(f)), [], "nothing written, no temp file");
  const { guard } = require("../export.cjs");
  assert.deepEqual(guard({ source: "# Clean\n", file: `<h1>Clean</h1><p>Zenith Labs</p><p>${token}</p>`, src: "c.md", out: "export-c.html", org: "demo", root: p }).problems,
    ["export-c.html: secret in the export's own text (gitleaks github-pat)", 'export-c.html: org "Zenith Labs" in the export\'s own text'], "what only the render adds is checked too");
});

// The real binary of a tool, never a mise shim: run() passes PATH only (no HOME), where a shim finds no version. The first
// one on PATH whose real path is not the mise binary, else the real path of `mise which`; null when neither exists.
function realBinary(tool) {
  const isShim = f => path.basename(fs.realpathSync(f)) === "mise";
  for (const d of (process.env.PATH || "").split(path.delimiter).filter(Boolean)) {
    const f = path.join(d, tool);
    try { fs.accessSync(f, fs.constants.X_OK); if (fs.statSync(f).isFile() && !isShim(f)) return fs.realpathSync(f); } catch { /* not here */ }
  }
  const w = spawnSync("mise", ["which", tool], { encoding: "utf8" });
  const f = w.status === 0 ? w.stdout.trim() : "";
  try { return f && !isShim(f) ? fs.realpathSync(f) : null; } catch { return null; }
}

test("export cannot run without its scanners, its names or a finished document: exit 2 and nothing written", needsExport, t => {
  const bins = { pandoc: realBinary("pandoc"), gitleaks: realBinary("gitleaks") };
  const missing = Object.keys(bins).filter(k => !bins[k]);
  if (missing.length) return t.skip(`no real ${missing.join(" or ")} binary outside the mise shims`);
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root);
  const qs = fs.readFileSync(path.join(dir, "fixtures", "questions.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const d = exportBoard(root, { ok: ["agreed", "# Fine\n"], asks: ["agreed", qs], noted: ["agreed", "# Noted\n"], rev: ["review", "# Review\n"], drafted: ["draft", "# Draft\n"] });
  fs.mkdirSync(path.join(d, "feedback", "inbox"), { recursive: true });
  fs.writeFileSync(path.join(d, "feedback", "inbox", "a.json"), JSON.stringify({ id: "a", notes: [{ id: "n", kind: "change", anchor: "A", text: "t", key: "doc:noted/p#0123abcd", state: "kept" }] }));
  const only = tool => { const b = path.join(root, `only-${tool}`); fs.mkdirSync(b, { recursive: true }); fs.symlinkSync(bins[tool], path.join(b, tool)); return b; };
  const empty = path.join(root, "empty-projects"); fs.mkdirSync(empty);
  for (const [args, extra, msg] of [
    [["ok", "--root", p], { PATH: only("pandoc") }, /gitleaks is not installed/],
    [["ok", "--root", p], { PATH: only("gitleaks") }, /pandoc is not installed/],
    [["ok"], {}, /no projects root to read names from/],
    [["ok", "--root", empty], {}, /private-terms: no workspace records/],
    [["rev", "--root", p], {}, /doc rev is review; only an agreed or published document exports/],
    [["drafted", "--root", p], {}, /doc drafted is draft/],
    [["asks", "--root", p], {}, /doc asks still has 3 open questions \(audit doc_agreed\)/],
    [["noted", "--root", p], {}, /doc noted still has 1 open note/],
    [["nope", "--root", p], {}, /no document nope on this board/]]) {
    const r = run(["export", "demo/audit/sample", args[0], "--html", ...args.slice(1)], { ...env, ...extra });
    assert.equal(r.code, 2, `${args.join(" ")}: ${r.err}`);
    assert.match(r.err, msg); assert.match(r.err, /; nothing written\n$/);
  }
  assert.equal(run(["export", "demo/audit/sample", "ok", "--root", p], env).code, 2, "--html is required");
  assert.deepEqual(fs.readdirSync(d).filter(f => /export|tmp$/.test(f)), []);
  assert.equal(run(["export", "demo/audit/sample", "ok", "--html", "--root", p], env).code, 0, "the same board exports a finished document");
});

test("export guard: gitleaks counts only exit 0 with a readable empty report as clean; exit 1 is a leak even with no report", needsExport, () => {
  const root = tmp(), p = projectsRoot(root), bin = path.join(root, "fake-bin");
  const d = exportBoard(root, { ok: ["agreed", "# Fine\n"] });
  fs.mkdirSync(bin);
  for (const [stdout, code, want, msg] of [
    ["", 1, 1, /^export refused: ok\.md: secret \(gitleaks exit 1, report unreadable\)\nexport refused: 1 problem\(s\); nothing written\n$/],
    ["not json", 1, 1, /ok\.md: secret \(gitleaks exit 1, report unreadable\)/],
    ["[]", 1, 1, /ok\.md: secret \(gitleaks exit 1, report unreadable\)/],
    ["", 0, 2, /export cannot run: gitleaks gave no report; nothing written/],
    ["{}", 0, 2, /gitleaks gave no report/],
    ["[]", 2, 2, /gitleaks exited 2/]]) {
    fs.writeFileSync(path.join(bin, "gitleaks"), `#!/bin/sh\ncat >/dev/null\nprintf '%s' '${stdout}'\nexit ${code}\n`, { mode: 0o755 });
    const r = run(["export", "demo/audit/sample", "ok", "--html", "--root", p], { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: `${bin}:${process.env.PATH}` });
    assert.equal(r.code, want, `${code} ${JSON.stringify(stdout)}: ${r.err}`);
    assert.match(r.err, msg);
  }
  assert.deepEqual(fs.readdirSync(d).filter(f => /export|tmp$/.test(f)), []);
});

test("export guard: the page is scanned as written and as read, entities decoded and link, image and title values included", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root), token = fakeToken();
  const d = exportBoard(root, { adr: ["agreed", "# ADR\n\nRead [the guide](https://zen&#105;th.example/guide).\n"] });
  const r = run(["export", "demo/audit/sample", "adr", "--html", "--root", p], env);
  assert.equal(r.code, 1, r.err);
  assert.equal(r.err, 'export refused: export-adr.html: org "zenith" in the export\'s own text\nexport refused: 1 problem(s); nothing written\n', "a term only in an href");
  assert.deepEqual(fs.readdirSync(d).filter(f => /export|tmp$/.test(f)), []);
  const { guard } = require("../export.cjs");
  const check = html => guard({ source: "# Clean\n", file: html, src: "c.md", out: "e.html", org: "demo", root: p }).problems;
  assert.deepEqual(check("<p>Zen&#x69;th&nbsp;Labs</p>"), ['e.html: org "Zenith Labs" in the export\'s own text'], "numeric and named entities are read");
  assert.deepEqual(check(`<p>&#${token.charCodeAt(0)};${token.slice(1)}</p>`), ["e.html: secret in the export's own text (gitleaks github-pat)"]);
  assert.deepEqual(check('<p><img src="x.png" alt="J&#97;ne Roe"></p>'), ['e.html: person "Roe" in the export\'s own text', 'e.html: person "Jane Roe" in the export\'s own text'], "an alt value, as written and read");
  assert.deepEqual(check("<html><head><title>Zen&#105;th Labs</title></head><body><p>Fine</p></body></html>"), ['e.html: org "Zenith Labs" in the export\'s own text'], "the title, read");
  const keep = process.env.PATH, only = path.join(root, "only-gitleaks"); fs.mkdirSync(only);
  fs.symlinkSync(spawnSync("sh", ["-c", "command -v gitleaks"], { encoding: "utf8" }).stdout.trim(), path.join(only, "gitleaks"));
  try { process.env.PATH = only; assert.deepEqual(guard({ source: "# C\n", file: "<p>C</p>", src: "c.md", out: "e.html", org: "demo", root: p }), { cannot: "pandoc is not installed" }, "the page must be read back"); }
  finally { process.env.PATH = keep; }
  assert.deepEqual(check("<!-- zenith --><p>Fine</p>"), ['e.html: org "zenith" in the export\'s own text'], "the page as written, comments too");
  assert.deepEqual(check('<p title="clean">Fine &amp; plain</p>'), []);
});

test("export writes only inside the board unless --out is absolute, and never follows a file at its temp path", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root);
  const d = exportBoard(root, { ok: ["agreed", "# Fine\n"] });
  for (const [args, msg] of [
    [["../ok"], /not a document id: \.\.\/ok/], [["ok/../../x"], /not a document id/], [[".."], /not a document id/],
    [["ok", "--out", "../escape.html"], /--out \.\.\/escape\.html leaves the board folder/], [["ok", "--out", "sub/../../x.html"], /leaves the board folder/], [["ok", "--out", ""], /--out needs a file/]]) {
    const r = run(["export", "demo/audit/sample", args[0], "--html", ...args.slice(1), "--root", p], env);
    assert.equal(r.code, 2, `${args.join(" ")}: ${r.err}`); assert.match(r.err, msg);
  }
  assert.deepEqual(fs.readdirSync(path.dirname(d)).sort(), ["sample"], "nothing beside the board");
  const victim = path.join(root, "victim.txt"); fs.writeFileSync(victim, "keep me\n");
  fs.symlinkSync(victim, path.join(d, "export-ok.html.tmp"));
  const r = run(["export", "demo/audit/sample", "ok", "--html", "--root", p], env);
  assert.equal(r.code, 2, r.err); assert.match(r.err, /export-ok\.html\.tmp already exists/);
  assert.equal(fs.readFileSync(victim, "utf8"), "keep me\n");
  assert.ok(fs.lstatSync(path.join(d, "export-ok.html.tmp")).isSymbolicLink(), "someone else's file is left alone");
  assert.ok(!fs.existsSync(path.join(d, "export-ok.html")));
  fs.unlinkSync(path.join(d, "export-ok.html.tmp"));
  assert.equal(run(["export", "demo/audit/sample", "ok", "--html", "--out", "sub-ok.html", "--root", p], env).code, 0, "a relative --out inside the board");
  assert.ok(fs.existsSync(path.join(d, "sub-ok.html")));
});

// Slice 9 (publish targets): the Markdown export for a repo, the publish field's shape, and the published record.
const withCode = `${settled}
\`\`\`mermaid
flowchart LR
  a --> b
\`\`\`

\`\`\`{.weird attr=x}
x
\`\`\`

Done. <b onclick="x">raw</b>
`;

test("export --md: GitHub Markdown under a title, type and status header; decisions without who; safe links; code keeps a plain language; no HTML", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root);
  const d = exportBoard(root, { adr: ["agreed", withCode], pub: ["published", "Shipped.\n"] });
  const r = run(["export", "demo/audit/sample", "adr", "--md", "--root", p], env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /exported doc adr: .*export-adr\.md/);
  const md = fs.readFileSync(path.join(d, "export-adr.md"), "utf8");
  assert.match(md, /^---\ntitle: "Retry budget ADR"\ntype: adr\nstatus: agreed\n---\n\n# Retry budget ADR\n/);
  assert.match(md, /Read \[the guide\]\(https:\/\/example\.com\/guide\), the notes, write, \[Rollout\]\(#rollout\) and Image: a chart\./);
  assert.match(md, /\| Do we take this decision\? +\| Yes, as written +\| 2026-12-17 \|/);
  assert.match(md, /\| What should the note say\? +\| We pause retries per partner\. +\| 2026-12-16 \|/);
  assert.match(md, /``` ?mermaid\nflowchart LR\n  a --> b\n```/, "a plain language word is kept (pandoc writes ``` mermaid, which CommonMark reads the same)");
  assert.doesNotMatch(md, /weird|attr=/, "anything else on a fence is dropped");
  assert.match(md, /Done\. \\<b onclick="x"\\>raw\\<\/b\\>/, "raw HTML stays text");
  assert.doesNotMatch(md, /Jane|jane@|Answered|qcard|:::|(?<!\\)<[a-z]/i, "no who, no card markup, no tag (an escaped \\< is text)");
  assert.equal(run(["export", "demo/audit/sample", "pub", "--md", "--root", p], env).code, 0);
  assert.equal(fs.readFileSync(path.join(d, "export-pub.md"), "utf8"), '---\ntitle: "pub"\ntype: adr\nstatus: published\n---\n\n# pub\n\nShipped.\n', "no heading of its own: the title is added");
  for (const [type, why] of [["", /^export cannot run: notype\.md: the header has no type line \(idea, /], ["type: memo", /^export cannot run: notype\.md:4: type: memo is not one of idea, /]]) {
    fs.writeFileSync(path.join(d, "notype.md"), `---\nid: notype\nstatus: agreed\n${type}\n---\n# N\n`);
    const data = JSON.parse(fs.readFileSync(path.join(d, "board.json"), "utf8"));
    if (!data.docs.some(x => x.id === "notype")) fs.writeFileSync(path.join(d, "board.json"), JSON.stringify({ ...data, docs: [...data.docs, { id: "notype", src: "notype.md" }] }));
    const r = run(["export", "demo/audit/sample", "notype", "--md", "--root", p], env);
    assert.equal(r.code, 2, r.err);
    assert.match(r.err, why, "the source's type line is named, not the export");
    assert.ok(!fs.existsSync(path.join(d, "export-notype.md")));
  }
  for (const args of [["adr"], ["adr", "--html", "--md"]]) assert.equal(run(["export", "demo/audit/sample", ...args, "--root", p], env).code, 2, `usage: ${args.join(" ")}`);
});

test("export --md: the same guard on what leaves: a secret, another org or an email refuses it and writes nothing", needsExport, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") }, p = projectsRoot(root), token = fakeToken();
  const d = exportBoard(root, { adr: ["agreed", `# ADR\n\nZenith Labs runs it.\nMail ops@example.org.\nkey = "${token}"\n`] });
  const r = run(["export", "demo/audit/sample", "adr", "--md", "--root", p], env);
  assert.equal(r.code, 1, r.err);
  assert.match(r.err, /export refused: adr\.md:\d+:\d+: secret \(gitleaks [a-z-]+\)/);
  assert.match(r.err, /export refused: adr\.md:\d+: org "Zenith Labs"/);
  assert.match(r.err, /export refused: adr\.md:\d+: email/);
  assert.match(r.err, /export refused: \d+ problem\(s\); nothing written\n$/);
  for (let i = 0; i + 8 <= token.length; i++) assert.ok(!(r.out + r.err).includes(token.slice(i, i + 8)), "no part of the secret is printed");
  assert.deepEqual(fs.readdirSync(d).filter(f => /export|tmp$/.test(f)), []);
  const { guard } = require("../export.cjs");
  assert.deepEqual(guard({ source: "# Clean\n", file: `# Clean\n\n[x](https://box.example.ts.net/a) Zenith&#32;Labs\n`, format: "md", src: "c.md", out: "e.md", org: "demo", root: p }).problems,
    ['e.md: org "zenith" in the export\'s own text', "e.md: tailnet host in the export's own text", 'e.md: org "Zenith Labs" in the export\'s own text'],
    "the file is scanned as written (link targets, the org id) and as read (entities: the org name)");
  const header = title => guard({ source: "# Clean\n", file: `---\ntitle: "${title}"\ntype: adr\nstatus: agreed\n---\n\n# Clean\n`, format: "md", src: "c.md", out: "e.md", org: "demo", root: p }).problems;
  for (const title of ["&#90;enith Labs", "Zenith&nbsp;Labs", "&#x5A;enith Labs"])
    assert.ok(header(title).includes('e.md: org "Zenith Labs" in the export\'s own text'), `an entity-encoded org in the front matter title is refused: ${title}`);
  assert.deepEqual(header("Retry budget"), [], "a clean header passes");
  const raw = file => guard({ source: "# Clean\n", file, format: "md", src: "c.md", out: "e.md", org: "demo", root: p }).problems;
  const unreadable = ["e.md: front matter the board cannot read (a ... closer, no closing ---, or a line that is not key: value)"];
  assert.deepEqual(raw('---\ntitle: "&#90;enith Labs"\n...\n\n# Clean\n'), unreadable, "a ... closer is refused, not scanned around");
  assert.deepEqual(raw('---\ntitle: "&#90;enith Labs"\n'), unreadable, "no closing --- is refused");
  assert.deepEqual(raw("---\n- &#90;enith Labs\n---\n# Clean\n"), unreadable, "a line that is not key: value is refused");
  assert.ok(raw('---\ntitle: "&#90;enith Labs"\n---').includes('e.md: org "Zenith Labs" in the export\'s own text'), "--- at EOF is read and scanned");
});

test("check: the publish field is none, html, repo-docs <repo> <path.md> or wiki <wiki> page|new ...; published is a date and a URL", () => {
  const root = tmp(), bin = fakePandoc(root), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none"), PATH: bin };
  const good = ["none", "html", "repo-docs projects docs/decisions/0042-retry.md", "wiki confluence page 123456", "wiki team-wiki new SPACE", "wiki team-wiki new SPACE 987"];
  const bad = {
    "wiki": "publish wiki needs", "wiki confluence page": "publish wiki needs", "wiki confluence edit 1": "publish wiki needs", "wiki confluence new S 1 2": "publish wiki needs",
    "repo-docs projects": "publish repo-docs needs a repo id and a path", "repo-docs projects ../x.md": "is not a relative .md path", "repo-docs projects /etc/x.md": "is not a relative .md path",
    "repo-docs projects docs/x.html": "is not a relative .md path", "repo-docs a/b docs/x.md": "publish repo-docs needs", "html x": "publish html takes nothing after it", "email": "unknown publish target email",
  };
  const docs = {};
  good.forEach((v, i) => { docs[`g${i}`] = `publish: ${v}`; });
  Object.keys(bad).forEach((v, i) => { docs[`b${i}`] = `publish: ${v}`; });
  docs.p0 = "published: 2026-12-17 https://example.com/pr/1";
  docs.p1 = "published: yesterday https://example.com/pr/1";
  docs.p2 = "published: 2026-12-17 file:///tmp/x";
  const d = put(root, "demo/audit/pub", { ...fixture, docs: Object.keys(docs).map(id => ({ id, src: `${id}.md` })) });
  for (const [id, line] of Object.entries(docs)) fs.writeFileSync(path.join(d, `${id}.md`), `---\nid: ${id}\ntype: adr\nstatus: agreed\n${line}\n---\n# H\n`);
  const c = run(["check", d], env);
  assert.equal(c.code, 1, c.out);
  assert.doesNotMatch(c.out, /doc (g\d|p0):/, "the good forms pass");
  Object.values(bad).forEach((m, i) => assert.ok(c.out.split("\n").some(l => l.includes(`doc b${i}: `) && l.includes(m)), `b${i}: ${m}\n${c.out}`));
  for (const id of ["p1", "p2"]) assert.match(c.out, new RegExp(`doc ${id}: published is not "<YYYY-MM-DD> <http\\(s\\) URL>"`));
});

test("published: status published and one published line, replaced on a second run; only an agreed document; audit flags one without the line", needsPandoc, () => {
  const root = tmp(), env = { OPENRIG_BOARDS_ROOT: root, PELE_DIR: path.join(root, "none") };
  const d = exportBoard(root, { adr: ["agreed", "# ADR\n\nBody.\n"], draft: ["draft", "# D\n"], old: ["published", "# Old\n"] });
  fs.writeFileSync(path.join(d, "adr.md"), "---\nid: adr\ntype: adr\nstatus: agreed\npublish: repo-docs projects docs/adr.md\n---\n# ADR\n\nBody.\n");
  let r = run(["published", "demo/audit/sample", "adr", "--where", "https://example.com/pull/7", "--date", "2026-12-17"], env);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out.trim().split("\n").at(-1), "doc adr published 2026-12-17: https://example.com/pull/7");
  assert.equal(fs.readFileSync(path.join(d, "adr.md"), "utf8"), "---\nid: adr\ntype: adr\nstatus: published\npublished: 2026-12-17 https://example.com/pull/7\npublish: repo-docs projects docs/adr.md\n---\n# ADR\n\nBody.\n");
  r = run(["published", "demo/audit/sample", "adr", "--where", "https://example.com/pull/8", "--date", "2026-12-18"], env);
  assert.equal(r.code, 0, r.err);
  assert.equal((fs.readFileSync(path.join(d, "adr.md"), "utf8").match(/^published: .*$/gm) || []).join(), "published: 2026-12-18 https://example.com/pull/8", "one line, the latest");
  for (const [args, why] of [[["draft", "--where", "https://example.com/x"], /only an agreed document/], [["adr", "--where", "not a url"], /must be one http\(s\) URL/],
    [["adr", "--where", "https://example.com/x", "--date", "17-12-2026"], /YYYY-MM-DD/], [["adr", "--where", "https://example.com/x", "--date", "2026-02-31"], /YYYY-MM-DD/],
    [["adr", "--where", "https://example.com/x", "--date", "2026-13-01"], /YYYY-MM-DD/], [["nope", "--where", "https://example.com/x"], /no document nope/], [["adr"], /usage/]]) {
    const x = run(["published", "demo/audit/sample", ...args], env);
    assert.equal(x.code, 2, args.join(" "));
    assert.match(x.err, why);
  }
  assert.deepEqual(fs.readdirSync(d).filter(f => /tmp$|lock/.test(f)), [], "no temp or lock left");
  const board = JSON.parse(fs.readFileSync(path.join(d, "board.json"), "utf8"));
  fs.writeFileSync(path.join(d, "board.json"), JSON.stringify({ ...board, missions: undefined, decisions: undefined }));
  const broken = run(["published", "demo/audit/sample", "adr", "--where", "https://example.com/pull/9", "--date", "2026-12-19"], env);
  assert.equal(broken.code, 2, "a render failure is not a success");
  assert.match(broken.err, /doc adr is published, but the board did not render: /);
  fs.writeFileSync(path.join(d, "board.json"), JSON.stringify(board));
  const a = audit(root, ["demo/audit/sample"], { PATH: fakeRig(root, { rigs: [] }) });
  assert.deepEqual(JSON.parse(a.out).failures.filter(f => f.check === "doc_published").map(f => f.message),
    ["doc old is published but says nothing of where or when: board.cjs published <board> old --where <url>"]);
});

test("render cache: a document converted once is not handed to pandoc again until it or pandoc changes", needsPandoc, () => {
  const t = tmp(), bin = path.join(t, "bin"), log = path.join(t, "calls"), real = spawnSync("sh", ["-c", "command -v pandoc"], { encoding: "utf8" }).stdout.trim();
  fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, "pandoc"), `#!/bin/sh\necho "$1" >> "${log}"\nexec "${real}" "$@"\n`, { mode: 0o755 });
  const run = text => JSON.parse(spawnSync(process.execPath, ["-e", `process.stdout.write(JSON.stringify(require(${JSON.stringify(path.join(dir, "markdown.cjs"))}).markdown(${JSON.stringify(text)})))`],
    { encoding: "utf8", env: { PATH: `${bin}:${process.env.PATH}`, HOME: t, OPENRIG_BOARDS_CACHE: path.join(t, "cache") } }).stdout);
  const calls = () => fs.readFileSync(log, "utf8").trim().split("\n").filter(l => l !== "--version").length;
  const first = run("# Title\n\nSome *text*.\n");
  assert.match(first.html, /<em>text<\/em>/); assert.equal(calls(), 1);
  assert.deepEqual(run("# Title\n\nSome *text*.\n"), first, "the cached page is the same page");
  assert.equal(calls(), 1, "an unchanged document is not converted again");
  run("# Title\n\nOther text.\n"); assert.equal(calls(), 2, "a changed document is converted");
});

test("server: pages go out gzipped to a browser that accepts it, and an unchanged page revalidates with 304", async () => {
  const s = await server();
  try {
    fs.writeFileSync(path.join(s.root, "demo/audit/sample/index.html"), `<!doctype html><title>t</title>${"<p>row</p>".repeat(500)}`);
    const raw = await new Promise((ok, no) => require("node:http").get(`${s.base}/`, { headers: { "accept-encoding": "gzip" } }, r => { const b = []; r.on("data", c => b.push(c)); r.on("end", () => ok({ r, body: Buffer.concat(b) })); }).on("error", no));
    assert.equal(raw.r.statusCode, 200); assert.equal(raw.r.headers["content-encoding"], "gzip"); assert.match(raw.r.headers.vary, /Accept-Encoding/);
    assert.match(require("node:zlib").gunzipSync(raw.body).toString("utf8"), /^<!doctype html>/i);
    const again = await fetch(`${s.base}/`, { headers: { "if-none-match": raw.r.headers.etag } });
    assert.equal(again.status, 304);
    // A page rewritten in place (a render) gets a new ETag, though its folder does not change: the old one gets the page again.
    await new Promise(ok => setTimeout(ok, 20));
    fs.writeFileSync(path.join(s.root, "demo/audit/sample/index.html"), `<!doctype html><title>t</title>${"<p>new</p>".repeat(500)}`);
    const after = await fetch(`${s.base}/`, { headers: { "if-none-match": raw.r.headers.etag } });
    assert.equal(after.status, 200, "a rendered page is not served as unchanged"); assert.match(await after.text(), /new/);
    const plain = await new Promise((ok, no) => require("node:http").get(`${s.base}/`, r => { r.resume(); r.on("end", () => ok(r)); }).on("error", no));
    assert.equal(plain.headers["content-encoding"], undefined, "no gzip without Accept-Encoding");
  } finally { s.stop(); }
});

test("server: a path that cannot be parsed answers 400 and the server stays up", async () => {
  const s = await server();
  try {
    const origin = new URL(s.base).origin;
    for (const p of ["/%ff", "/demo/audit/sample/%ff", "//"]) assert.equal((await fetch(origin + p)).status, 400, p);
    assert.equal((await fetch(`${s.base}/board.json`)).status, 200);
  } finally { s.stop(); }
});

test("server: a redirect to a name with non-ASCII characters is encoded and the server stays up", async () => {
  const s = await server();
  try {
    const name = "b\u00e1o c\u00e1o \u65e5", at = `${s.base}/${encodeURIComponent(name)}`;
    fs.mkdirSync(path.join(s.root, "demo/audit/sample", name));
    fs.writeFileSync(path.join(s.root, "demo/audit/sample", name, "index.html"), "folder page");
    const r = await fetch(`${at}?x=1`);
    assert.deepEqual([r.url, await r.text()], [`${at}/?x=1`, "folder page"]);
    const login = await fetch(`${at}?k=${s.token}`, { redirect: "manual" });
    assert.deepEqual([login.status, login.headers.get("location")], [302, encodeURIComponent(name)]);
  } finally { s.stop(); }
});

test("server: an unreadable file does not stop the server", async () => {
  const s = await server();
  try {
    const locked = path.join(s.root, "demo/audit/sample/locked.txt");
    fs.writeFileSync(locked, "x"); fs.chmodSync(locked, 0);
    await fetch(`${s.base}/locked.txt`).then(r => r.text()).catch(() => {});
    assert.equal((await fetch(`${s.base}/board.json`)).status, 200);
  } finally { s.stop(); }
});
