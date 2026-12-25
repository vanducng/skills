// The text side of rig-arena.cjs: reads a rig spec line by line, plans the clones and their edges, writes them in.
// No YAML library, so the spec keeps its comments, order and quoting. A shape this cannot read is refused.
"use strict";

class Refused extends Error {}
const BUILD = /^(?:build|impl)\d*$/, REVIEW = /^(?:review|r)\d*$/;
const indentOf = line => line.length - line.trimStart().length;
const bare = v => String(v).trim().replace(/^["']|["']$/g, "");
const skip = line => !line.trim() || line.trim().startsWith("#");
const value = (block, pad, key) => { const l = block.find(x => x.startsWith(`${pad}${key}:`)); return l ? bare(l.slice(pad.length + key.length + 1).replace(/\s+#.*$/, "")) : ""; };

// One edge list: its `edges:` line, the indent of its items, the last line of its last item, and the items.
function edgeList(lines, key, end, pod) {
  const inline = lines[key].replace(/^\s*edges:/, "").replace(/#.*$/, "").trim();
  if (inline && inline !== "[]") throw new Refused(`line ${key + 1}: an inline edges list is not read; write one edge per line`);
  const items = [];
  let itemIndent = indentOf(lines[key]) + 2, last = key;
  for (let i = key + 1; i < end; i++) {
    if (skip(lines[i])) continue;
    const flow = /^(\s*)-\s*\{(.*)\}\s*(?:#.*)?$/.exec(lines[i]), block = /^(\s*)-\s+(\w+):\s*(\S*)/.exec(lines[i]), e = {}, at = i;
    let lastLine = i;
    if (flow) for (const part of flow[2].split(",")) e[bare(part.slice(0, part.indexOf(":")))] = bare(part.slice(part.indexOf(":") + 1));
    else if (block) {
      e[block[2]] = bare(block[3]);
      while (i + 1 < end && (skip(lines[i + 1]) || indentOf(lines[i + 1]) > block[1].length)) {
        const m = skip(lines[++i]) ? null : /^\s+(\w+):\s*(\S*)/.exec(lines[i]);
        if (m) e[m[1]] = bare(m[2]);
        if (!skip(lines[i])) lastLine = i;
      }
    }
    if (!e.kind || !e.from || !e.to) throw new Refused(`line ${at + 1}: an edge this tool cannot read (it needs kind, from and to)`);
    itemIndent = (flow || block)[1].length;
    last = lastLine;
    items.push({ kind: e.kind, from: e.from, to: e.to });
  }
  return { key, itemIndent, last, items, pod };
}

// The parts of a rig spec this tool reads and writes, by line: pods, their member blocks, and the edge lists.
function parse(text) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n", lines = text.split(/\r?\n/);
  const top = lines.map((l, i) => (/^[A-Za-z_]/.test(l) ? i : -1)).filter(i => i >= 0);
  const span = key => { const at = top.find(i => lines[i].startsWith(`${key}:`)); return at === undefined ? null : [at, top.find(i => i > at) ?? lines.length]; };
  const podsAt = span("pods");
  if (!podsAt) throw new Refused("no pods: list in the rig spec");
  // The first line at or after `from` that is neither blank, a comment, nor inside: comments never end a block.
  const until = (from, inside) => { let i = from; while (i < podsAt[1] && (skip(lines[i]) || inside(lines[i]))) i++; return i; };
  const pods = [];
  let pod = null, podIndent = -1, section = "", memberIndent = -1;
  for (let i = podsAt[0] + 1; i < podsAt[1]; i++) {
    const line = lines[i];
    if (skip(line)) continue;
    const indent = indentOf(line), dash = /^\s*- /.test(line), id = (/^\s*- id:\s*(\S+)/.exec(line) || [])[1];
    if (podIndent < 0 || (dash && indent === podIndent)) {
      if (!id) throw new Refused(`line ${i + 1}: a pod that does not start with "- id:"`);
      podIndent = indent;
      pod = { id: bare(id), members: [], edges: null, membersEnd: -1 };
      pods.push(pod);
      section = "";
      memberIndent = -1;
    } else if (!dash && indent === podIndent + 2) {
      section = /^\s*members:\s*(?:#.*)?$/.test(line) ? "members" : "";
      if (/^\s*edges:/.test(line)) {
        const end = until(i + 1, l => indentOf(l) > indent || (/^\s*- /.test(l) && indentOf(l) === indent));
        pod.edges = edgeList(lines, i, end, pod.id);
        i = end - 1;
      }
    } else if (section === "members" && dash && (memberIndent < 0 || indent === memberIndent)) {
      if (!id) throw new Refused(`line ${i + 1}: a member that does not start with "- id:"`);
      memberIndent = indent;
      let end = until(i + 1, l => indentOf(l) > indent);
      while (skip(lines[end - 1])) end--;
      pod.members.push({ id: bare(id), pod: pod.id, seat: `${pod.id}.${bare(id)}`, start: i, end, indent });
      pod.membersEnd = end;
      i = end - 1;
    }
  }
  const rigEdges = span("edges"), name = (/^name:\s*(\S+)/m.exec(text) || [])[1];
  const lists = [...pods.map(p => p.edges), rigEdges && edgeList(lines, rigEdges[0], rigEdges[1], null)].filter(Boolean);
  return { lines, eol, name: name ? bare(name) : "", pods, members: pods.flatMap(p => p.members), lists };
}

// A clone keeps its model's keys and drops its comment lines, except a `#` line inside a block scalar.
function dropComments(block) {
  const out = [];
  let scalar = -1;
  for (const line of block) {
    if (scalar >= 0 && (!line.trim() || indentOf(line) > scalar)) { out.push(line); continue; }
    scalar = /:\s*[|>][-+0-9]*\s*$/.test(line) ? indentOf(line) : -1;
    if (!line.trim().startsWith("#")) out.push(line);
  }
  return out;
}

// What to add so the rig has o.writers writers and a judge, and every writer and reviewer has the edges of the
// first one. Edges are planned for seats the rig already has too, so a second run adds an edge an earlier run lost.
// A seat in another pod than the first one is left alone: its edges would not keep the list they belong to.
function plan(text, o) {
  const spec = parse(text);
  const writers = spec.members.filter(m => BUILD.test(m.id)), reviewers = spec.members.filter(m => REVIEW.test(m.id));
  if (!writers.length) throw new Refused("no build seat (build*, impl*) to clone a writer from");
  if (o.judge && !reviewers.length) throw new Refused("no review seat (review*, r<n>) to clone the judge from; pass --no-judge to add writers only");
  const taken = new Set(spec.members.map(m => m.id)), adds = [], notes = [];
  const pads = m => " ".repeat(m.indent + 2), used = o.model && writers.some(w => value(spec.lines.slice(w.start, w.end), pads(w), "model") === o.model);
  if (used) notes.push(`a writer already runs ${o.model}: --model is not used again`);
  const clone = (from, role) => {
    const base = from.id.replace(/\d+$/, ""), pad = " ".repeat(from.indent + 2);
    let n = 2;
    while (taken.has(base + n)) n++;
    const id = base + n, block = dropComments(spec.lines.slice(from.start, from.end));
    taken.add(id);
    block[0] = `${" ".repeat(from.indent)}- id: ${id}`;
    const at = key => block.findIndex(l => l.startsWith(`${pad}${key}:`));
    const set = (key, to) => { if (at(key) >= 0) block[at(key)] = `${pad}${key}: ${to}`; else block.push(`${pad}${key}: ${to}`); };
    if (role === "judge") set("restore_policy", "relaunch_fresh");
    if (role === "writer" && o.model && !used && !adds.length) set("model", o.model);
    adds.push({ id, pod: from.pod, seat: `${from.pod}.${id}`, clonedFrom: from.seat, role, block, model: value(block, pad, "model"), runtime: value(block, pad, "runtime") });
  };
  for (let n = writers.length; n < o.writers; n++) clone(writers[0], "writer");
  if (o.model && !used && !adds.length) throw new Refused(`--model has no new writer to go on: the rig already has ${writers.length} writers`);
  if (o.judge && reviewers.length < 2) clone(reviewers[0], "judge");
  // Lists grow as each seat is mirrored, so the judge also gets an edge to every new writer.
  const lists = spec.lists.map(l => ({ ...l, all: l.items.map(e => ({ ...e })) })), edges = [];
  const mirror = (seat, from) => {
    if (seat.pod !== from.pod) return notes.push(`${seat.seat} is in another pod than ${from.seat}: its edges are left as they are`);
    for (const l of lists) {
      if (l.pod && l.pod !== from.pod) continue;
      const [was, now] = l.pod ? [from.id, seat.id] : [from.seat, seat.seat], full = id => (l.pod ? `${l.pod}.${id}` : id);
      for (const e of [...l.all]) {
        const row = e.from === was ? { kind: e.kind, from: now, to: e.to } : e.to === was ? { kind: e.kind, from: e.from, to: now } : null;
        if (!row || row.from === row.to || l.all.some(x => x.kind === row.kind && x.from === row.from && x.to === row.to)) continue;
        l.all.push(row);
        edges.push({ kind: row.kind, from: full(row.from), to: full(row.to), list: l.key, row });
      }
    }
  };
  for (const w of [...writers.slice(1), ...adds.filter(a => a.role === "writer")]) mirror(w, writers[0]);
  if (o.judge) for (const r of [...reviewers.slice(1), ...adds.filter(a => a.role === "judge")]) mirror(r, reviewers[0]);
  return { spec, rig: o.rig || spec.name, adds, edges, notes };
}

// The spec text with these clones (a Set of pod.member ids) and these planned edges (a Set of them) written in.
function render(p, seats, edges) {
  const out = [...p.spec.lines], inserts = [];
  for (const pod of p.spec.pods) {
    const blocks = p.adds.filter(a => a.pod === pod.id && seats.has(a.seat)).flatMap(a => a.block);
    if (blocks.length) inserts.push({ at: pod.membersEnd, lines: blocks });
  }
  for (const l of p.spec.lists) {
    const rows = p.edges.filter(e => e.list === l.key && edges.has(e)).map(e => `${" ".repeat(l.itemIndent)}- {kind: ${e.kind}, from: ${e.row.from}, to: ${e.row.to}}`);
    if (rows.length) inserts.push({ at: l.last + 1, lines: rows });
  }
  for (const ins of inserts.sort((a, b) => b.at - a.at)) out.splice(ins.at, 0, ...ins.lines);
  return out.join(p.spec.eol);
}

module.exports = { Refused, BUILD, REVIEW, parse, plan, render };
