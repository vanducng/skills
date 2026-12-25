// node --test skills/openrig-workspace/scripts/rig-arena.test.cjs
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const S = path.join(__dirname, "rig-arena.cjs");

// A native team rig: one writer, one reviewer, flow-style edges in the pod and at the rig level.
const TEAM = `version: "0.2"
name: demo-rig
pods:
  - id: orch
    members:
      - id: human
        agent_ref: "builtin:terminal"
        runtime: terminal
        cwd: "."
      - id: lead
        agent_ref: "local:agents/lead"
        runtime: claude-code
        model: model-a
        cwd: "."
    edges:
      - {kind: escalates_to, from: lead, to: human}
  - id: dev
    members:
      # The only writer.
      - id: build
        agent_ref: "local:agents/build"
        runtime: claude-code
        model: model-b
        cwd: "."
      - id: qa
        agent_ref: "local:agents/qa"
        runtime: claude-code
        model: model-b
        cwd: "."
      - id: review
        agent_ref: "local:agents/review"
        runtime: claude-code
        model: model-a
        cwd: "."
    edges:
      - {kind: can_observe, from: review, to: build}
edges:
  - {kind: delegates_to, from: orch.lead, to: dev.build}
  - {kind: delegates_to, from: orch.lead, to: dev.review}
  - {kind: escalates_to, from: dev.build, to: orch.lead}
  - {kind: escalates_to, from: dev.review, to: orch.lead}
`;

// A Pi rig with the older seat names, a review pod, an env block per seat, block-style edges and an empty pod list.
const PI = `name: pi-rig
pods:
  - id: lead
    members:
      - id: owner
        runtime: pi-tui
        model: gw/model-a:medium
    edges: []
  - id: dev
    members:
      - id: impl
        agent_ref: "local:../../agents/pi-seat"
        runtime: pi-tui
        model: gw/model-b:high
        cwd: "."
        env:
          PI_TUI_ROLE: implementer
    edges: []
  - id: review
    members:
      - id: r1
        runtime: pi-tui
        model: gw/model-c:high
        restore_policy: resume_if_possible
        env:
          PI_TUI_ROLE: review
    edges: []
edges:
  - kind: delegates_to
    from: lead.owner
    to: dev.impl
  - kind: can_observe
    from: review.r1
    to: dev.impl
`;

// A task dir inside a synthetic workspace, a fake `rig` on PATH and a fake `bin/fleet` that reports the memory budget.
function setup(spec, { available = 8, refuse = [], invalid = false, fleet = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rig-arena-test-"));
  const task = path.join(root, "orgs", "o", "projects", "p", "tasks", "t");
  fs.mkdirSync(task, { recursive: true });
  fs.mkdirSync(path.join(root, "bin"));
  fs.mkdirSync(path.join(root, "stub"));
  fs.writeFileSync(path.join(root, "workspace.yaml"), "schema: test\n");
  fs.writeFileSync(path.join(task, "rig.yaml"), spec);
  const budget = JSON.stringify({ data: { available_gb: available, budget: { seat_gb: 0.5, headroom_gb: 3 } } });
  if (fleet) fs.writeFileSync(path.join(root, "bin", "fleet"), `#!/bin/sh\necho '${budget}'\n`, { mode: 0o755 });
  const no = refuse.map(id => `case "$*" in *"/${id}.member.yaml"*) echo '{"ok": false, "error": "refused"}'; exit 1;; esac`).join("\n");
  fs.writeFileSync(path.join(root, "stub", "rig"), `#!/bin/sh\necho "$@" >> "${root}/rig.calls"\n` +
    `if [ "$1" = add ]; then cp "$4" "${root}/$(basename "$4")"; fi\n` +
    (invalid ? `if [ "$1" = spec ]; then echo "not valid"; exit 1; fi\n` : "") + `${no}\necho '{"ok": true}'\n`, { mode: 0o755 });
  const env = { PATH: `${path.join(root, "stub")}:${process.env.PATH}`, HOME: root };
  const file = path.join(task, "rig.yaml");
  return { root, task, file, run: (cmd, ...a) => spawnSync(process.execPath, [S, cmd, file, ...a], { env, encoding: "utf8" }),
    spec: () => fs.readFileSync(file, "utf8"), calls: () => { try { return fs.readFileSync(path.join(root, "rig.calls"), "utf8"); } catch { return ""; } } };
}
const json = r => JSON.parse(r.stdout);

test("plan clones the writer twice and the reviewer once, each with the edges of its model", () => {
  const s = setup(TEAM);
  const r = s.run("plan", "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = json(r);
  assert.equal(out.rig, "demo-rig");
  assert.deepEqual(out.add.map(a => [a.seat, a.clonedFrom, a.role]), [
    ["dev.build2", "dev.build", "writer"], ["dev.build3", "dev.build", "writer"], ["dev.review2", "dev.review", "judge"]]);
  const edges = out.edges.map(e => `${e.kind} ${e.from} ${e.to}`);
  for (const want of ["can_observe dev.review dev.build2", "can_observe dev.review2 dev.build", "can_observe dev.review2 dev.build3",
    "delegates_to orch.lead dev.build3", "escalates_to dev.build2 orch.lead", "delegates_to orch.lead dev.review2", "escalates_to dev.review2 orch.lead"]) assert.ok(edges.includes(want), want);
  assert.equal(edges.length, 11);
  assert.equal(s.spec(), TEAM, "plan writes nothing");
  assert.equal(s.calls(), "", "plan asks the rig nothing");
});

test("apply writes the spec, then adds each seat and edge to the running rig, and a second run adds nothing", () => {
  const s = setup(TEAM);
  const r = s.run("apply", "--model", "model-z");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /memory: 8 GB available, 6\.5 GB after 3 seats, headroom 3 GB/);
  const spec = s.spec();
  assert.match(spec, / {6}- id: build2\n {8}agent_ref: "local:agents\/build"\n {8}runtime: claude-code\n {8}model: model-z\n {8}cwd: "\."\n {6}- id: build3\n(?: {8}.*\n){2} {8}model: model-b\n/);
  assert.match(spec, / {6}- id: review2\n(?: {8}.*\n){4} {8}restore_policy: relaunch_fresh\n {4}edges:/);
  assert.match(spec, / {6}- \{kind: can_observe, from: review2, to: build3\}\nedges:/);
  assert.match(spec, /\n {2}- \{kind: escalates_to, from: dev\.review2, to: orch\.lead\}\n$/);
  assert.equal(spec.split("\n").filter(l => !TEAM.split("\n").includes(l)).some(l => l.includes("#")), false, "a clone carries no comment of its model");
  for (const line of TEAM.split("\n")) assert.ok(spec.includes(line), `kept: ${line}`);
  const calls = s.calls().trim().split("\n");
  assert.match(calls[0], /^spec validate /, "the spec is checked before a seat starts");
  assert.deepEqual(calls.slice(1, 4).map(c => c.split(" ").slice(0, 3).join(" ")), ["add demo-rig dev", "add demo-rig dev", "add demo-rig dev"]);
  assert.ok(calls.includes("edge add demo-rig dev.review2 dev.build3 --kind can_observe --json"));
  const fragment = fs.readFileSync(path.join(s.root, "build2.member.yaml"), "utf8");
  assert.equal(fragment, `id: build2\nagent_ref: "local:agents/build"\nruntime: claude-code\nmodel: model-z\ncwd: ${JSON.stringify(s.task)}\n`);
  assert.match(s.run("plan").stdout, /^nothing to add/);
});

test("a Pi rig with the older names: impl2, impl3 and r2, the env block kept, block edges read, empty lists filled", () => {
  const s = setup(PI);
  assert.equal(s.run("apply", "--skip-memory-check").status, 0);
  const spec = s.spec();
  assert.match(spec, / {6}- id: impl3\n(?: {8}.*\n){4} {8}env:\n {10}PI_TUI_ROLE: implementer\n/);
  assert.match(spec, / {6}- id: r2\n {8}runtime: pi-tui\n {8}model: gw\/model-c:high\n {8}restore_policy: relaunch_fresh\n {8}env:\n {10}PI_TUI_ROLE: review\n/);
  assert.match(spec, /\n {2}- \{kind: can_observe, from: review\.r2, to: dev\.impl3\}\n/);
  assert.match(spec, /\n {2}- \{kind: delegates_to, from: lead\.owner, to: dev\.impl2\}\n/);
  assert.ok(s.calls().includes("add pi-rig review "), "the judge goes into the review pod");
  assert.match(fs.readFileSync(path.join(s.root, "impl2.member.yaml"), "utf8"), /^env:\n {2}PI_TUI_ROLE: implementer\n/m);
});

test("a rig that already has the seats gets nothing, and a second reviewer is the judge", () => {
  const s = setup(TEAM);
  s.run("apply");
  const before = s.spec();
  assert.equal(json(s.run("plan", "--writers", "3", "--json")).add.length, 0);
  assert.deepEqual(json(s.run("plan", "--writers", "4", "--json")).add.map(a => a.seat), ["dev.build4"]);
  assert.equal(s.spec(), before);
});

test("refusals write nothing and start nothing", () => {
  const usage = (...a) => { const s = setup(TEAM); const r = s.run(...a); assert.equal(r.status, 2, r.stderr); assert.equal(s.calls(), ""); return r.stderr; };
  assert.match(usage("plan", "--writers", "9"), /2 to 6/);
  assert.match(usage("plan", "--bogus"), /unknown flag/);
  assert.match(usage("plan", "--model"), /needs a value/);
  const refused = (spec, opts, ...a) => { const s = setup(spec, opts); const r = s.run(...a); assert.equal(r.status, 1, r.stdout); assert.equal(s.spec(), spec); assert.doesNotMatch(s.calls(), /^add /m); return r.stderr; };
  assert.match(refused(TEAM.replace(/id: build\n/, "id: writer\n"), {}, "plan"), /no build seat/);
  assert.match(refused(TEAM.replace(/id: review\n/, "id: critic\n"), {}, "plan"), /no review seat .* --no-judge/);
  assert.match(refused(TEAM, { available: 4 }, "apply"), /not enough memory for 3 seats: 4 GB available, 2\.5 GB after, headroom 3 GB/);
  assert.match(refused(TEAM, { fleet: false }, "apply"), /cannot check memory/);
  assert.match(refused(TEAM, { invalid: true }, "apply"), /does not validate, rig\.yaml left as it was/);
  assert.match(refused(TEAM, {}, "section"), /one writer: run apply first/);
});

test("--no-judge adds writers only", () => {
  const out = json(setup(TEAM.replace(/id: review\n/, "id: critic\n")).run("plan", "--no-judge", "--writers", "2", "--json"));
  assert.deepEqual(out.add.map(a => a.seat), ["dev.build2"]);
});

test("a seat the rig refuses is taken out of the spec again, with its edges, and the run fails", () => {
  const s = setup(TEAM, { refuse: ["build3"] });
  const r = s.run("apply");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /added dev\.build2[\s\S]*FAILED dev\.build3[\s\S]*FAILED dev\.review2: skipped after an earlier failure/);
  const spec = s.spec();
  assert.match(spec, /- id: build2\n/);
  assert.doesNotMatch(spec, /build3|review2/);
  assert.match(spec, /- \{kind: can_observe, from: review, to: build2\}/);
  assert.doesNotMatch(s.calls(), /edge add .*(build3|review2)/);
});

test("section names this rig's seats: the last reviewer judges, the first keeps the verdict", () => {
  const s = setup(TEAM);
  s.run("apply");
  const text = s.run("section").stdout;
  assert.match(text, /^## Arena\n/);
  assert.match(text, /This rig has 3 writers: `dev\.build`, `dev\.build2`, `dev\.build3`\./);
  assert.match(text, /\| Cross-judge \| `dev\.review2`, fresh, read-only \|/);
  assert.match(text, /\| Verify \| `dev\.qa`, then `dev\.review` \|/);
  assert.match(text, /\| Frame \| `orch\.lead` \|/);
  assert.doesNotMatch(text, /\{\{/);
  const solo = setup(TEAM.replace(/id: review\n/, "id: critic\n"));
  solo.run("apply", "--no-judge");
  assert.match(solo.run("section").stdout, /\| Cross-judge \| none: this rig has one review seat/);
});
