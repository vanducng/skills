#!/usr/bin/env node
// Adds arena seats to a running team rig: writers cloned from its first build seat, a judge cloned from its first
// review seat. A clone keeps that seat's runtime, model, role and edges. The method is in references/arena.md.
//
//   rig-arena.cjs plan <rig.yaml> [--writers <n>] [--model <id>] [--no-judge] [--rig <name>] [--json]
//   rig-arena.cjs apply <rig.yaml> [the same flags] [--skip-memory-check]
//   rig-arena.cjs section <rig.yaml>
//
// plan prints what is missing and writes nothing. apply validates the new spec on a copy, then starts each seat
// (`rig add`) and wires each edge (`rig edge add`), and writes a seat or an edge into rig.yaml only once the rig has
// it. So a refused or interrupted run leaves rig.yaml true, and running apply again adds only what is missing.
// A seat that already runs is written in when its runtime and model are the clone's, and refused when they are not.
// section prints the Arena section for the task AGENTS.md with this rig's seat names.
// --writers is the number of writers the rig ends with (2 to 6, default 3). --model puts one new writer on another
// model, unless a writer already runs it. --rig names the rig when the spec's name: is not the running rig's.
// A rig that already has two review seats gets no new judge.
// Exit 0 done or nothing to add, 1 refused or something failed, 2 usage error.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { Refused, BUILD, REVIEW, parse, plan, render } = require("./rig-arena-spec.cjs");

class Usage extends Error {}
const LEAD = /^(?:lead|owner)$/, QA = /^qa\d*$/;
const VALUE = new Set(["--writers", "--model", "--rig"]), FLAG = new Set(["--json", "--no-judge", "--skip-memory-check"]);
const HELP = "usage: rig-arena.cjs plan|apply|section <rig.yaml> [--writers <n>] [--model <id>] [--no-judge] [--rig <name>] [--json] [--skip-memory-check]";

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (FLAG.has(a)) o[a] = true;
    else if (VALUE.has(a)) { if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Usage(`${a} needs a value`); o[a] = argv[++i]; }
    else if (a.startsWith("--")) throw new Usage(`unknown flag ${a}`);
    else o._.push(a);
  }
  if (o._.length !== 2 || !["plan", "apply", "section"].includes(o._[0])) throw new Usage(HELP);
  const writers = o["--writers"] === undefined ? 3 : Number(o["--writers"]);
  if (!Number.isInteger(writers) || writers < 2 || writers > 6) throw new Usage("--writers takes a whole number from 2 to 6");
  return { ...o, writers, model: o["--model"], rig: o["--rig"], judge: !o["--no-judge"] };
}

function rig(argv) {
  const r = spawnSync("rig", argv, { encoding: "utf8" });
  if (r.error && r.error.code === "ENOENT") throw new Refused("the rig command is not on PATH");
  if (r.error) return { ok: false, out: "", said: r.error.message };
  let ok = r.status === 0;
  try { if (JSON.parse(r.stdout).ok === false) ok = false; } catch { /* a plain text answer */ }
  return { ok, out: r.stdout || "", said: `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-3).join(" ").slice(0, 300) };
}

function liveSeats(name) {
  try {
    const j = JSON.parse(rig(["ps", "--nodes", "--json", "--rig", name]).out);
    return new Map((Array.isArray(j) ? j : j.entries).map(n => [n.logicalId, n]));
  } catch { return null; }
}

function workspaceRoot(from) {
  if (process.env.PROJECTS_ROOT) return process.env.PROJECTS_ROOT;
  for (let d = from; d !== path.dirname(d); d = path.dirname(d)) if (fs.existsSync(path.join(d, "workspace.yaml"))) return d;
  return null;
}

// `rig-launch` does not count `rig add`, so the budget is read here: `fleet launch-check` for one seat, times n.
function memory(dir, seats, session) {
  const by = "Check by hand, then pass --skip-memory-check", root = workspaceRoot(dir), fleet = root && path.join(root, "bin", "fleet");
  if (!fleet || !fs.existsSync(fleet)) throw new Refused(`cannot check memory: no bin/fleet in the workspace. ${by}`);
  const r = spawnSync(fleet, ["launch-check", "--json", "--cwd", dir, "--", "seat", "launch", session, "--fresh"], { encoding: "utf8" });
  let d;
  try { d = JSON.parse(r.stdout).data; } catch { d = null; }
  if (!d) throw new Refused(`cannot check memory: fleet launch-check gave no answer. ${by}`);
  if (d.ok === false || (d.reasons || []).length) throw new Refused(`this host is over its memory budget: ${(d.reasons || []).join("; ") || "fleet launch-check refused"}`);
  if (!d.budget) return "this host has no memory_budget; not checked";
  const n = [d.available_gb, d.budget.seat_gb, d.budget.headroom_gb];
  if (n.some(x => typeof x !== "number")) throw new Refused(`cannot check memory: fleet launch-check gave no numbers. ${by}`);
  const after = n[0] - seats * n[1];
  if (after < n[2]) throw new Refused(`not enough memory for ${seats} seats: ${n[0]} GB available, ${after.toFixed(1)} GB after, headroom ${n[2]} GB`);
  return `${n[0]} GB available, ${after.toFixed(1)} GB after ${seats} seats, headroom ${n[2]} GB`;
}

function apply(file, dir, text, p, o) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rig-arena-")), notes = [...p.notes], failed = [], mode = fs.statSync(file).mode & 0o777;
  const seats = new Set(), edges = new Set(), lost = id => p.adds.some(a => a.seat === id) && !seats.has(id);
  const write = body => { fs.writeFileSync(`${file}.rig-arena`, body); fs.chmodSync(`${file}.rig-arena`, mode); fs.renameSync(`${file}.rig-arena`, file); };
  const save = () => write(render(p, seats, edges));
  try {
    if (!p.rig) throw new Refused("cannot tell the rig: no name: in the spec; pass --rig");
    fs.writeFileSync(path.join(tmp, "rig.yaml"), render(p, new Set(p.adds.map(a => a.seat)), new Set(p.edges)));
    const check = rig(["spec", "validate", path.join(tmp, "rig.yaml")]);
    if (!check.ok) throw new Refused(`the new spec does not validate, nothing written: ${check.said}`);
    const read = liveSeats(p.rig), live = read || new Map(), fresh = p.adds.filter(a => !live.has(a.seat));
    if (!read) notes.push("the rig's running seats could not be read: a seat that already runs will be refused by rig add");
    if (fresh.length && !o["--skip-memory-check"]) notes.push(`memory: ${memory(dir, fresh.length, `${fresh[0].clonedFrom.replace(".", "-")}@${p.rig}`)}`);
    try { write(text); } catch (e) { throw new Refused(`cannot write ${file}, nothing started: ${e.message}`); }
    for (const a of p.adds) {
      const row = live.get(a.seat), differs = row ? ["runtime", "model"].filter(k => row[k] && a[k] && row[k] !== a[k]) : [];
      let r = { ok: true };
      if (row && row.sessionStatus && row.sessionStatus !== "running") r = { ok: false, said: `it is in the rig but ${row.sessionStatus}: start or remove it, then run apply again` };
      else if (differs.length) r = { ok: false, said: `a seat of that name runs with ${differs.map(k => `${k} ${row[k]}`).join(", ")}, so it is not a copy of ${a.clonedFrom}: write it into rig.yaml by hand, then run apply again` };
      else if (row) notes.push(`${a.seat} already runs: written into rig.yaml, not started again`);
      else if (failed.length) r = { ok: false, said: "skipped after an earlier failure" };
      else {
        const cut = a.block[0].indexOf("- ") + 2, f = path.join(tmp, `${a.id}.member.yaml`);
        fs.writeFileSync(f, a.block.map(l => l.slice(cut).replace(/^cwd:\s*(?:"\."|'\.'|\.)\s*$/, `cwd: ${JSON.stringify(dir)}`)).join("\n") + "\n");
        r = rig(["add", p.rig, a.pod, f, "--rig-root", dir, "--json"]);
      }
      if (r.ok) { seats.add(a.seat); save(); } else failed.push(`${a.seat}: ${r.said}`);
    }
    for (const e of p.edges.filter(e => !lost(e.from) && !lost(e.to))) {
      const r = rig(["edge", "add", p.rig, e.from, e.to, "--kind", e.kind, "--json"]);
      if (r.ok) { edges.add(e); save(); } else failed.push(`edge ${e.kind} ${e.from} -> ${e.to}: ${r.said}`);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return { added: [...seats], wired: [...edges], failed, notes };
}

function section(text) {
  const spec = parse(text), name = m => `\`${m.seat}\``, pick = re => spec.members.filter(m => re.test(m.id));
  const writers = pick(BUILD), reviewers = pick(REVIEW), lead = pick(LEAD)[0], qa = pick(QA)[0];
  if (writers.length < 2) throw new Refused("this rig has one writer: run apply first");
  const fill = { lead: lead ? name(lead) : "the lead", writers: writers.map(name).join(", "), count: String(writers.length), default: String(Math.min(3, writers.length)),
    verdict: reviewers.length ? name(reviewers[0]) : "the review seat", qa: qa ? name(qa) : "QA",
    judge: reviewers.length > 1 ? `${name(reviewers[reviewers.length - 1])}, read-only, in a new conversation` : "none: this rig has one review seat, which keeps the verdict, so the lead scores alone" };
  return fs.readFileSync(path.join(__dirname, "..", "references", "arena-section.md"), "utf8").replace(/\{\{(\w+)\}\}/g, (all, k) => fill[k] ?? all);
}

function main(argv) {
  const o = args(argv);
  if (!fs.existsSync(o._[1]) || !fs.statSync(o._[1]).isFile()) throw new Usage(`no rig spec file at ${o._[1]}`);
  // A symlinked spec is written at its target; the seats still run in the folder the link is in, as `rig up` has it.
  const file = fs.realpathSync(o._[1]), dir = path.dirname(path.resolve(o._[1])), text = fs.readFileSync(file, "utf8");
  if (o._[0] === "section") return { code: 0, text: section(text) };
  const p = plan(text, o), edge = e => ({ kind: e.kind, from: e.from, to: e.to }), arrow = e => `${e.kind} ${e.from} -> ${e.to}`;
  const out = { rig: p.rig, add: p.adds.map(a => ({ seat: a.seat, clonedFrom: a.clonedFrom, role: a.role, model: a.model })), edges: p.edges.map(edge), notes: p.notes, applied: false };
  if (!p.adds.length && !p.edges.length) return { code: 0, text: o["--json"] ? JSON.stringify(out, null, 2) : ["nothing to add: the rig already has the writers, the judge and their edges", ...p.notes].join("\n") };
  const seat = a => `${a.seat} (${a.role}, cloned from ${a.clonedFrom}, ${a.model || "model unset"})`;
  let lines = [...out.add.map(a => `would add ${seat(a)}`), `would add edges: ${p.edges.map(arrow).join("; ") || "none"}`, ...p.notes, "nothing written: run apply to add them"];
  if (o._[0] === "apply") {
    const done = apply(file, dir, text, p, o);
    Object.assign(out, { applied: true, added: done.added, wired: done.wired.map(edge), failed: done.failed, notes: done.notes });
    lines = [...out.add.map(a => `${done.added.includes(a.seat) ? "added" : "NOT ADDED"} ${seat(a)}`), `edges added: ${done.wired.map(arrow).join("; ") || "none"}`, ...done.notes, ...done.failed.map(f => `FAILED ${f}`),
      done.failed.length ? "rig.yaml holds only what the rig took. Fix the failure and run apply again: it adds what is missing" : "next: fleet rig-lint, then `rig-arena.cjs section` into the task AGENTS.md, then brief the lead (references/arena.md)"];
  }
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
