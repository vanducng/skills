#!/usr/bin/env node
// Adds arena seats to a team rig: writers cloned from its first build seat and a judge cloned from its first review
// seat. A clone gets the member block and every edge of the seat it copies, so it keeps that rig's runtime, model
// and role. The method (several writers build one slice, one result ships) is in references/arena.md.
//
//   rig-arena.cjs plan <rig.yaml> [--writers <n>] [--model <id>] [--no-judge] [--rig <name|id>] [--json]
//   rig-arena.cjs apply <rig.yaml> [the same flags] [--skip-memory-check]
//   rig-arena.cjs section <rig.yaml>
//
// plan prints what it would add and writes nothing. apply writes the members and edges into rig.yaml, checks the
// spec, then adds them to the running rig (`rig add`, `rig edge add`); a seat the rig refuses is taken out of
// rig.yaml again. section prints the Arena section for the task AGENTS.md with this rig's seat names.
// --writers is the number of writers the rig ends with (2 to 6, default 3). --model gives the first added writer
// another model. A rig that already has two review seats gets no new judge.
// Exit 0 done or nothing to add, 1 refused or a seat failed, 2 usage error.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

class Usage extends Error {}
class Refused extends Error {}
const BUILD = /^(?:build|impl)\d*$/, REVIEW = /^(?:review|r)\d*$/, LEAD = /^(?:lead|owner)$/, QA = /^qa\d*$/;
const VALUE = new Set(["--writers", "--model", "--rig"]), FLAG = new Set(["--json", "--no-judge", "--skip-memory-check"]);
const indentOf = line => line.length - line.trimStart().length;
const bare = v => String(v).trim().replace(/^["']|["']$/g, "");

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (FLAG.has(a)) o[a] = true;
    else if (VALUE.has(a)) { if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Usage(`${a} needs a value`); o[a] = argv[++i]; }
    else if (a.startsWith("--")) throw new Usage(`unknown flag ${a}`);
    else o._.push(a);
  }
  if (o._.length !== 2 || !["plan", "apply", "section"].includes(o._[0])) throw new Usage("usage: rig-arena.cjs plan|apply|section <rig.yaml> [--writers <n>] [--model <id>] [--no-judge] [--rig <name|id>] [--json] [--skip-memory-check]");
  o.writers = o["--writers"] === undefined ? 3 : Number(o["--writers"]);
  if (!Number.isInteger(o.writers) || o.writers < 2 || o.writers > 6) throw new Usage("--writers takes a whole number from 2 to 6");
  return o;
}

// One edge list: its `edges:` line, the indent its items use, and each item as {kind, from, to, last}.
function edgeList(lines, key, end) {
  const items = [];
  let itemIndent = indentOf(lines[key]) + 2;
  for (let i = key + 1; i < end; i++) {
    const flow = /^(\s*)-\s*\{(.*)\}\s*(?:#.*)?$/.exec(lines[i]), block = /^(\s*)-\s+(kind|from|to):\s*(\S+)/.exec(lines[i]);
    if (flow) {
      const e = Object.fromEntries(flow[2].split(",").map(p => p.split(":").map(bare)));
      itemIndent = flow[1].length;
      items.push({ kind: e.kind, from: e.from, to: e.to, last: i });
    } else if (block) {
      const e = { [block[2]]: bare(block[3]) };
      itemIndent = block[1].length;
      let j = i;
      for (let m; j + 1 < end && (m = /^\s+(kind|from|to):\s*(\S+)/.exec(lines[j + 1])); j++) e[m[1]] = bare(m[2]);
      items.push({ ...e, last: j });
      i = j;
    }
  }
  return { key, itemIndent, items, pod: null };
}

// The parts of a rig spec this tool reads and writes, by line: pods, their member blocks, and the edge lists.
function parse(text) {
  const lines = text.split("\n");
  const top = lines.map((l, i) => (/^[A-Za-z_]/.test(l) ? i : -1)).filter(i => i >= 0);
  const span = key => { const at = top.find(i => new RegExp(`^${key}:`).test(lines[i])); return at === undefined ? null : [at, top.find(i => i > at) ?? lines.length]; };
  const podsAt = span("pods");
  if (!podsAt) throw new Refused("cannot read the rig spec: no pods: list");
  const pods = [];
  let pod = null, podIndent = -1, inMembers = false;
  for (let i = podsAt[0] + 1; i < podsAt[1]; i++) {
    const line = lines[i], item = /^(\s*)- id:\s*(\S+)/.exec(line);
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (item && (podIndent < 0 || item[1].length === podIndent)) {
      podIndent = item[1].length;
      pod = { id: bare(item[2]), members: [], edges: null, membersEnd: i };
      pods.push(pod);
      inMembers = false;
    } else if (pod && indentOf(line) === podIndent + 2 && /^\s*[A-Za-z_]+:/.test(line)) {
      inMembers = /^\s*members:\s*$/.test(line);
      if (/^\s*edges:/.test(line)) {
        let end = i + 1;
        while (end < podsAt[1] && (!lines[end].trim() || indentOf(lines[end]) > podIndent + 2 || /^\s*- /.test(lines[end]) && indentOf(lines[end]) === podIndent + 2)) end++;
        pod.edges = { ...edgeList(lines, i, end), pod: pod.id };
      }
    } else if (pod && inMembers && item) {
      let end = i + 1;
      while (end < podsAt[1] && (!lines[end].trim() || indentOf(lines[end]) > item[1].length)) end++;
      while (!lines[end - 1].trim()) end--;
      pod.members.push({ id: bare(item[2]), pod: pod.id, start: i, end, indent: item[1].length });
      pod.membersEnd = end;
      i = end - 1;
    }
  }
  const rigEdges = span("edges");
  const name = (/^name:\s*(\S+)/m.exec(text) || [])[1];
  return { lines, name: name ? bare(name) : "", pods, members: pods.flatMap(p => p.members), rigEdges: rigEdges ? edgeList(lines, rigEdges[0], rigEdges[1]) : null };
}

const nextId = (model, taken) => { const base = model.replace(/\d+$/, ""); let n = 2; while (taken.has(base + n)) n++; return base + n; };

function plan(text, o) {
  const spec = parse(text);
  const writers = spec.members.filter(m => BUILD.test(m.id)), reviewers = spec.members.filter(m => REVIEW.test(m.id));
  if (!writers.length) throw new Refused("no build seat (build*, impl*) to clone a writer from");
  const wantJudge = !o["--no-judge"] && reviewers.length < 2;
  if (wantJudge && !reviewers.length) throw new Refused("no review seat (review*, r<n>) to clone the judge from; pass --no-judge to add writers only");
  const taken = new Set(spec.members.map(m => m.id)), adds = [];
  const clone = (model, role) => {
    const id = nextId(model.id, taken);
    taken.add(id);
    let block = spec.lines.slice(model.start, model.end);
    block[0] = block[0].replace(/(- id:\s*)\S+/, `$1${id}`);
    const pad = " ".repeat(model.indent + 2), set = (key, value) => {
      const at = block.findIndex(l => new RegExp(`^${pad}${key}:`).test(l));
      if (at >= 0) block[at] = `${pad}${key}: ${value}`; else block.push(`${pad}${key}: ${value}`);
    };
    if (role === "judge") set("restore_policy", "relaunch_fresh");
    if (role === "writer" && o["--model"] && !adds.some(a => a.role === "writer")) set("model", o["--model"]);
    block = block.filter(l => !l.trim().startsWith("#"));
    adds.push({ id, pod: model.pod, seat: `${model.pod}.${id}`, clonedFrom: `${model.pod}.${model.id}`, role, block, model: bare((block.find(l => /^\s*model:/.test(l)) || "model: ").split(":").slice(1).join(":")) });
  };
  for (let n = writers.length; n < o.writers; n++) clone(writers[0], "writer");
  if (o["--model"] && !adds.length) throw new Refused(`--model has no writer to go on: the rig already has ${writers.length} writers`);
  if (wantJudge) clone(reviewers[0], "judge");
  // A clone gets every edge of the seat it copies. Lists grow as we go, so the judge also sees the new writers.
  const lists = [...spec.pods.map(p => p.edges).filter(Boolean), spec.rigEdges].filter(Boolean).map(l => ({ ...l, all: l.items.map(e => ({ ...e })), added: [] }));
  for (const a of adds) for (const l of lists) {
    const [was, now] = l.pod ? [a.clonedFrom.split(".")[1], a.id] : [a.clonedFrom, a.seat];
    if (l.pod && l.pod !== a.pod) continue;
    for (const e of [...l.all]) {
      const twin = e.from === was ? { ...e, from: now } : e.to === was ? { ...e, to: now } : null;
      if (!twin || l.all.some(x => x.kind === twin.kind && x.from === twin.from && x.to === twin.to)) continue;
      const edge = { kind: twin.kind, from: twin.from, to: twin.to };
      l.all.push(edge);
      l.added.push(edge);
    }
  }
  const full = l => e => ({ kind: e.kind, from: l.pod ? `${l.pod}.${e.from}` : e.from, to: l.pod ? `${l.pod}.${e.to}` : e.to });
  return { spec, rig: o["--rig"] || spec.name, adds, lists, edges: lists.flatMap(l => l.added.map(full(l))) };
}

// The spec text with the given clones and their edges written in. `keep` names the seats (pod.member) to write.
function render(p, keep) {
  const out = [...p.spec.lines], inserts = [];
  const live = id => !p.adds.some(a => a.seat === id) || keep.has(id);
  for (const pod of p.spec.pods) {
    const blocks = p.adds.filter(a => a.pod === pod.id && keep.has(a.seat)).flatMap(a => a.block);
    if (blocks.length) inserts.push({ at: pod.membersEnd, lines: blocks });
  }
  for (const l of p.lists) {
    const added = l.added.filter(e => live(l.pod ? `${l.pod}.${e.from}` : e.from) && live(l.pod ? `${l.pod}.${e.to}` : e.to));
    if (!added.length) continue;
    const rows = added.map(e => `${" ".repeat(l.itemIndent)}- {kind: ${e.kind}, from: ${e.from}, to: ${e.to}}`);
    if (!l.items.length) out[l.key] = out[l.key].replace(/edges:.*$/, "edges:");
    inserts.push({ at: (l.items.length ? l.items[l.items.length - 1].last : l.key) + 1, lines: rows });
  }
  for (const ins of inserts.sort((a, b) => b.at - a.at)) out.splice(ins.at, 0, ...ins.lines);
  return out.join("\n");
}

function workspaceRoot(from) {
  if (process.env.PROJECTS_ROOT) return process.env.PROJECTS_ROOT;
  for (let d = from; d !== path.dirname(d); d = path.dirname(d)) if (fs.existsSync(path.join(d, "workspace.yaml"))) return d;
  return null;
}

// `rig-launch` does not count `rig add`, so the budget is read here: one seat's numbers from `fleet launch-check`.
function memory(dir, seats, session) {
  const root = workspaceRoot(dir), fleet = root && path.join(root, "bin", "fleet");
  const r = fleet && fs.existsSync(fleet) ? spawnSync(fleet, ["launch-check", "--json", "--cwd", dir, "--", "seat", "launch", session, "--fresh"], { encoding: "utf8" }) : null;
  let d;
  try { d = JSON.parse(r.stdout).data; } catch { d = null; }
  const n = d && [d.available_gb, d.budget && d.budget.seat_gb, d.budget && d.budget.headroom_gb];
  if (!n || n.some(x => typeof x !== "number")) throw new Refused("cannot check memory: fleet launch-check gave no numbers. Check by hand, then pass --skip-memory-check");
  const after = n[0] - seats * n[1];
  if (after < n[2]) throw new Refused(`not enough memory for ${seats} seats: ${n[0]} GB available, ${after.toFixed(1)} GB after, headroom ${n[2]} GB`);
  return `${n[0]} GB available, ${after.toFixed(1)} GB after ${seats} seats, headroom ${n[2]} GB`;
}

function rig(argv) {
  const r = spawnSync("rig", argv, { encoding: "utf8" });
  let ok = r.status === 0;
  try { if (JSON.parse(r.stdout).ok === false) ok = false; } catch { /* plain text answer */ }
  return { ok, said: `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-3).join(" ").slice(0, 300) };
}

function apply(file, text, p, o) {
  const dir = path.dirname(file), notes = [];
  if (!p.rig) throw new Refused("cannot tell the rig: no name: in the spec; pass --rig");
  if (!o["--skip-memory-check"]) notes.push(memory(dir, p.adds.length, `${p.adds[0].clonedFrom.replace(".", "-")}@${p.rig}`));
  fs.writeFileSync(file, render(p, new Set(p.adds.map(a => a.seat))));
  const check = rig(["spec", "validate", file]);
  if (!check.ok) { fs.writeFileSync(file, text); throw new Refused(`the new spec does not validate, rig.yaml left as it was: ${check.said}`); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rig-arena-")), done = new Set(), failed = [];
  for (const a of p.adds) {
    const cut = indentOf(a.block[0]) + 2;
    const fragment = a.block.map((l, i) => (i ? l.slice(cut) : l.trimStart().slice(2))).map(l => l.replace(/^cwd:\s*(?:"\."|'\.'|\.)\s*$/, `cwd: ${JSON.stringify(dir)}`)).join("\n") + "\n";
    const f = path.join(tmp, `${a.id}.member.yaml`);
    fs.writeFileSync(f, fragment);
    const r = failed.length ? { ok: false, said: "skipped after an earlier failure" } : rig(["add", p.rig, a.pod, f, "--rig-root", dir, "--json"]);
    if (r.ok) done.add(a.seat); else failed.push(`${a.seat}: ${r.said}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const lost = id => p.adds.some(a => a.seat === id) && !done.has(id);
  for (const e of p.edges.filter(e => !lost(e.from) && !lost(e.to))) {
    const r = rig(["edge", "add", p.rig, e.from, e.to, "--kind", e.kind, "--json"]);
    if (!r.ok) failed.push(`edge ${e.kind} ${e.from} -> ${e.to}: ${r.said}`);
  }
  if (done.size < p.adds.length) fs.writeFileSync(file, render(p, done));
  return { added: [...done], failed, notes };
}

function section(text) {
  const spec = parse(text), seat = m => `\`${m.pod}.${m.id}\``, pick = re => spec.members.filter(m => re.test(m.id));
  const writers = pick(BUILD), reviewers = pick(REVIEW), lead = pick(LEAD)[0], qa = pick(QA)[0];
  if (writers.length < 2) throw new Refused("this rig has one writer: run apply first");
  const fill = { lead: lead ? seat(lead) : "the lead", writers: writers.map(seat).join(", "), count: String(writers.length), default: String(Math.min(3, writers.length)), verdict: reviewers.length ? seat(reviewers[0]) : "the review seat", qa: qa ? seat(qa) : "QA",
    judge: reviewers.length > 1 ? `${seat(reviewers[reviewers.length - 1])}, fresh, read-only` : "none: this rig has one review seat, which keeps the verdict, so the lead scores alone" };
  return fs.readFileSync(path.join(__dirname, "..", "references", "arena-section.md"), "utf8").replace(/\{\{(\w+)\}\}/g, (all, k) => fill[k] ?? all);
}

function main(argv) {
  const o = args(argv), file = path.resolve(o._[1]);
  if (!fs.existsSync(file)) throw new Usage(`no rig spec at ${o._[1]}`);
  const text = fs.readFileSync(file, "utf8");
  if (o._[0] === "section") return { code: 0, text: section(text) };
  const p = plan(text, o), brief = a => ({ seat: a.seat, clonedFrom: a.clonedFrom, role: a.role, model: a.model });
  const out = { rig: p.rig, add: p.adds.map(brief), edges: p.edges, applied: false };
  if (o._[0] === "apply" && p.adds.length) Object.assign(out, apply(file, text, p, o), { applied: true });
  const lines = !p.adds.length ? ["nothing to add: the rig already has the writers and the judge"] : [
    ...out.add.map(a => `${out.applied ? (out.added.includes(a.seat) ? "added" : "FAILED") : "would add"} ${a.seat} (${a.role}, cloned from ${a.clonedFrom}, ${a.model || "model unset"})`),
    `${out.applied ? "edges" : "would add edges"}: ${p.edges.map(e => `${e.kind} ${e.from} -> ${e.to}`).join("; ") || "none"}`,
    ...(out.notes || []).map(n => `memory: ${n}`), ...(out.failed || []).map(f => `FAILED ${f}`),
    out.applied ? "next: fleet rig-lint, then `rig-arena.cjs section` into the task AGENTS.md, then brief the lead (references/arena.md)" : "nothing written: run apply to add them"];
  return { code: out.failed && out.failed.length ? 1 : 0, text: o["--json"] ? JSON.stringify(out, null, 2) : lines.join("\n") };
}

try {
  const { code, text } = main(process.argv.slice(2));
  process.stdout.write(text.replace(/\n*$/, "\n"));
  process.exitCode = code;
} catch (e) {
  if (!(e instanceof Usage) && !(e instanceof Refused)) throw e;
  process.stderr.write(`rig-arena: ${e.message}\n`);
  process.exit(e instanceof Usage ? 2 : 1);
}
