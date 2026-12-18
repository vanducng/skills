// Markdown documents to board HTML, through pandoc at render time (gfm, raw HTML off, sandboxed: no network, no file
// reads). markdown.lua turns raw HTML into text, drops unsafe links and turns images into links. Without pandoc, or when
// it fails, the page shows the Markdown source as plain text and says why.
"use strict";
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ARGS = ["-f", "gfm-raw_html+fenced_divs", "-t", "html5", "--sandbox", "--wrap=none", "--id-prefix=d-", "--lua-filter", path.join(__dirname, "markdown.lua")];
// export --md: the same reader and filters, written as GitHub Markdown with raw HTML off, so the file holds no tag.
const MD_ARGS = ["-f", "gfm-raw_html+fenced_divs", "-t", "gfm-raw_html", "--sandbox", "--wrap=none",
  "--lua-filter", path.join(__dirname, "markdown.lua"), "--lua-filter", path.join(__dirname, "export.lua")];
// A tag the filter should have made impossible; output with one is refused. Text has every < escaped, so <...> is a tag.
const UNSAFE = /^<\/?(?:script|style|iframe|frame|object|embed|link|meta|base|form|img|video|audio|source|svg)\b|\son[a-z]+\s*=|\s(?:href|src)\s*=\s*["']?\s*(?:javascript|vbscript|data):/i;

const escHtml = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// {html} from pandoc, or {html, fallback: "missing" | "failed", reason} with the source as plain text. `exporting` adds
// export.lua: settled cards as a decisions table, links only to http(s) and # anchors.
function markdown(text, { exporting = false } = {}) {
  const plain = (fallback, reason) => ({ html: `<pre class="dgsrc">${escHtml(text)}</pre>`, fallback, reason });
  const args = exporting ? [...ARGS, "--lua-filter", path.join(__dirname, "export.lua")] : ARGS;
  const r = spawnSync("pandoc", args, { input: text, encoding: "utf8", timeout: 30000, maxBuffer: 64 * 1024 * 1024 });
  if (r.error && r.error.code === "ENOENT") return plain("missing", "pandoc is not installed");
  if (r.error || r.status !== 0) return plain("failed", `pandoc: ${String((r.error && r.error.message) || r.stderr || `exit ${r.status}`).trim().split("\n")[0]}`);
  if ((r.stdout.match(/<[^>]*>/g) || []).some(t => UNSAFE.test(t))) return plain("failed", "pandoc output had markup a document may not carry");
  return { html: r.stdout };
}

// The export as Markdown: {md}, or {fallback: "missing" | "failed", reason}.
function markdownExport(text) {
  const r = spawnSync("pandoc", MD_ARGS, { input: text, encoding: "utf8", timeout: 30000, maxBuffer: 64 * 1024 * 1024 });
  if (r.error && r.error.code === "ENOENT") return { fallback: "missing", reason: "pandoc is not installed" };
  if (r.error || r.status !== 0) return { fallback: "failed", reason: `pandoc: ${String((r.error && r.error.message) || r.stderr || `exit ${r.status}`).trim().split("\n")[0]}` };
  return { md: r.stdout };
}

// The first "# " heading outside a code fence, else the fallback.
function docTitle(text, fallback) {
  const m = /^# +(.+?)(?:\s+#+)?\s*$/m.exec(String(text).replace(/^(```+|~~~+)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, ""));
  return m ? m[1] : fallback;
}

// A document's header: a front-matter block (--- on the first line, then key: value lines, then ---). Returns the fields,
// the body after the block, and the lines that are not "key: scalar". No block: header null and the text as the body.
function docHeader(text) {
  const s = String(text).replace(/^\uFEFF/, "");
  const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(s);
  if (!m) return { header: null, body: s, problems: [] };
  const header = Object.create(null), problems = []; // a key named constructor or __proto__ is just a key
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const kv = /^([A-Za-z][\w-]*):(?:[ \t]+(.*?))?[ \t]*$/.exec(line);
    if (!kv) { problems.push(`header line is not "key: value": ${line.trim().slice(0, 60)}`); continue; }
    const [, key, raw = ""] = kv, q = raw[0];
    if (key in header) problems.push(`header key ${key} is given twice`);
    else if (!raw || /^[[{|>&*!-]/.test(raw)) problems.push(`header ${key} is not a single value`);
    else if (q === '"' || q === "'") {
      if (raw.length < 2 || raw.at(-1) !== q) problems.push(`header ${key}: the quote is not closed`);
      else header[key] = q === '"' ? raw.slice(1, -1).replace(/\\(["\\])/g, "$1") : raw.slice(1, -1).replace(/''/g, "'");
    } else header[key] = raw.replace(/\s+#.*$/, "");
  }
  return { header, body: s.slice(m[0].length), problems };
}

module.exports = { markdown, markdownExport, docTitle, docHeader, escHtml };
