// A document's export, as one standalone HTML page or as a Markdown file for a repo, and the guard that runs before
// either is written (board.cjs export). The page is one file: inline CSS, no script, a Content-Security-Policy that loads
// nothing, printable. The Markdown file is GitHub Markdown with no HTML in it, under a header of title, type and status.
// The guard fails closed. It scans the source (with who answered a card left out, as the export leaves it out), the file
// as written and the file as read, for secrets (gitleaks, redacted) and for private names, hosts, paths and emails
// (private-terms.cjs, whose terms come from the caller's projects root at run time). A hit is a problem; a scanner that
// cannot run is a stop.
"use strict";
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { escHtml, docHeader } = require("./markdown.cjs");

const CSS = `:root { color-scheme: light; --text: #131820; --muted: #465163; --line: #d5dbe3; --soft: #f3f5f8; --accent: #0b5cc7; }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: var(--text); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
main { max-width: 46rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
.meta { margin: 0 0 1.5rem; color: var(--muted); font-size: .9rem; }
h1, h2, h3, h4 { line-height: 1.25; margin: 1.8em 0 .5em; } h1 { font-size: 2rem; margin-top: 0; } h2 { font-size: 1.4rem; } h3 { font-size: 1.15rem; }
p, ul, ol, table, pre, blockquote { margin: 0 0 1rem; }
a { color: var(--accent); }
code, pre { font: .9em/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
code { background: var(--soft); padding: .1em .3em; border-radius: 4px; }
pre { background: var(--soft); padding: .8rem 1rem; border-radius: 6px; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
pre code { background: none; padding: 0; }
blockquote { margin-left: 0; padding-left: 1rem; border-left: 3px solid var(--line); color: var(--muted); }
.wide { overflow-x: auto; margin: 0 0 1rem; } .wide table { margin: 0; }
table { width: 100%; border-collapse: collapse; font-size: .95rem; }
th, td { text-align: left; vertical-align: top; padding: .45rem .6rem; border-bottom: 1px solid var(--line); }
th { border-bottom-width: 2px; }
table.decisions td:last-child, table.decisions th:last-child { white-space: nowrap; }
@media print { main { max-width: none; padding: 0; } .wide { overflow: visible; } a { color: inherit; } pre { white-space: pre-wrap; } h1, h2, h3 { break-after: avoid; } tr, pre, blockquote { break-inside: avoid; } }
@page { margin: 18mm; }`;

// The standalone page. A document with a top-level heading anywhere keeps its own, as render draws it; only a document
// with none gets the title added. The meta line follows a heading that opens the page, else it comes first.
function page({ title, type, status, updated, html }) {
  const meta = `<p class="meta">${escHtml([type, status, updated && `updated ${updated}`].filter(Boolean).join(" · "))}</p>`;
  const body = /^\s*<h1[\s>]/.test(html) ? html.replace("</h1>", `</h1>\n${meta}`)
    : /<h1[\s>]/.test(html) ? `${meta}\n${html}` : `<h1>${escHtml(title)}</h1>\n${meta}\n${html}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(title)}</title>
<style>
${CSS}
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
}

// The Markdown file: a header a repo can read, then the document. Without its own `# ` heading, the title is added.
function mdFile({ title, type, status, md }) {
  const q = v => `"${String(v).replace(/[\\"]/g, c => `\\${c}`)}"`;
  const body = /^# /.test(md) ? md : `# ${title}\n\n${md}`;
  return `---\ntitle: ${q(title)}\ntype: ${type}\nstatus: ${status}\n---\n\n${body.replace(/\n*$/, "\n")}`;
}

// The source as the export carries it: `Answered: <who>, <date>` keeps only its date. Line for line, so a hit's line
// number is the source file's.
const withoutWho = text => text.replace(/^(\s*Answered\s*:\s*).*?(\d{4}-\d{2}-\d{2})?\s*$/gim, (_, lead, date) => `${lead}${date || ""}`);
// The file as a reader or a browser takes it. A page: the body's text plus the title and every href, src, title and alt
// value, with each named and numeric entity read (pandoc's HTML reader knows them all). Markdown: its text with escapes
// and entities read, and each front matter value, taken as the board takes it (docHeader), as its own paragraph: the gfm
// reader drops the block and a docs site shows it. A file opening with --- whose header the board cannot read is refused,
// never scanned around. The raw file is scanned too, so link targets are seen.
function textOf(file, format) {
  let input = file, from = "gfm";
  if (format === "md") {
    const { header, body, problems } = docHeader(file);
    if (/^\uFEFF?---[ \t]*(?:\r?\n|$)/.test(file) && (!header || problems.length))
      return { refused: "front matter the board cannot read (a ... closer, no closing ---, or a line that is not key: value)" };
    input = [body, ...Object.values(header || {})].join("\n\n");
  } else if (format === "html") {
    const values = [...file.matchAll(/<title>([^<]*)<\/title>|\s(?:href|src|title|alt)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(m => m[1] ?? m[2] ?? m[3]);
    input = file.replace(/<head>[\s\S]*?<\/head>/i, "") + values.map(v => `<p>${v.replace(/</g, "&lt;")}</p>`).join("\n");
    from = "html";
  }
  const r = spawnSync("pandoc", ["-f", from, "-t", "plain", "--wrap=none"], { input, encoding: "utf8", timeout: 30000, maxBuffer: 64 * 1024 * 1024 });
  if (r.error || r.status !== 0) return { cannot: r.error && r.error.code === "ENOENT" ? "pandoc is not installed" : "pandoc could not read the export back" };
  return { text: r.stdout };
}

function gitleaks(text) {
  const r = spawnSync("gitleaks", ["stdin", "--redact", "--no-banner", "--log-level", "error", "--report-format", "json", "--report-path", "-"], { input: text, encoding: "utf8", timeout: 60000, maxBuffer: 16 * 1024 * 1024 });
  if (r.error) return { cannot: r.error.code === "ENOENT" ? "gitleaks is not installed" : `gitleaks: ${r.error.message}` };
  if (r.status !== 0 && r.status !== 1) return { cannot: `gitleaks exited ${r.status}: ${String(r.stderr).trim().split("\n")[0]}` };
  let report;
  try { report = JSON.parse(r.stdout); } catch { report = null; }
  const hits = Array.isArray(report) ? report.map(f => ({ rule: f.RuleID, line: f.StartLine, col: f.StartColumn })).sort((a, b) => a.line - b.line || a.col - b.col) : [];
  // Exit 1 is a leak even when its report cannot be read; only exit 0 with an empty report is clean.
  if (r.status === 1 && !hits.length) return { hits: [{ rule: "exit 1, report unreadable" }] };
  if (!Array.isArray(report)) return { cannot: "gitleaks gave no report" };
  return { hits };
}

// {cannot: why} when a scanner cannot run, else {problems: [line]} (empty: clean). Lines never hold a secret's text.
function guard({ source, file, format = "html", src, out, org, root }) {
  if (!root) return { cannot: "no projects root to read names from (--root or $PROJECTS_ROOT)" };
  let pt, terms;
  try { pt = require(path.join(__dirname, "..", "..", "scripts", "private-terms.cjs")); terms = pt.load(root, { own: org || "" }); }
  catch (e) { return { cannot: `private-terms: ${String(e.message).split("\n")[0]}` }; }
  const read = textOf(file, format);
  if (read.cannot) return { cannot: read.cannot };
  if (read.refused) return { problems: [`${out}: ${read.refused}`] };
  const text = withoutWho(source), pages = [file, read.text], problems = [];
  const leaks = gitleaks(text), leaksOut = pages.map(gitleaks), stopped = [leaks, ...leaksOut].find(l => l.cannot);
  if (stopped) return { cannot: stopped.cannot };
  for (const h of leaks.hits) problems.push(h.line ? `${src}:${h.line}:${h.col}: secret (gitleaks ${h.rule})` : `${src}: secret (gitleaks ${h.rule})`);
  const srcRules = new Set(leaks.hits.map(h => h.rule));
  for (const rule of new Set(leaksOut.flatMap(l => l.hits.map(h => h.rule)))) if (!srcRules.has(rule)) problems.push(`${out}: secret in the export's own text (gitleaks ${rule})`);
  const name = h => h.source === "shape" ? h.term : `${h.kind} "${h.term}"`;
  const hits = pt.scanText(text, terms, { shapes: true }), srcNames = new Set(hits.map(name));
  for (const h of hits) problems.push(`${src}:${h.line}: ${name(h)}`);
  for (const n of new Set(pages.flatMap(p => pt.scanText(p, terms, { shapes: true }).map(name)))) if (!srcNames.has(n)) problems.push(`${out}: ${n} in the export's own text`);
  return { problems };
}

module.exports = { page, mdFile, guard };
