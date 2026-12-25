// node --test skills/openrig-workspace/scripts/rig-arena.test.cjs
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const S = path.join(__dirname, "rig-arena.cjs");
const member = (id, model) => `      - id: ${id}\n        agent_ref: "local:agents/${id}"\n        runtime: claude-code\n        profile: default\n        model: ${model}\n        cwd: "."\n`;

// A native team rig: one writer, one reviewer, flow-style edges in the pod and at the rig level.
const TEAM = `version: "0.2"
name: demo-rig
pods:
  - id: orch
    label: Orchestration
    members:
      - id: human
        agent_ref: "builtin:terminal"
        runtime: terminal
        profile: none
        cwd: "."
${member("lead", "model-a")}    edges:
      - {kind: escalates_to, from: lead, to: human}
  - id: dev
    label: Development
    members:
${member("build", "model-b")}${member("qa", "model-b")}${member("review", "model-a")}    edges:
      - {kind: can_observe, from: review, to: build}
edges:
  - {kind: delegates_to, from: orch.lead, to: dev.build}
  - {kind: delegates_to, from: orch.lead, to: dev.review}
  - {kind: escalates_to, from: dev.build, to: orch.lead}
  - {kind: escalates_to, from: dev.review, to: orch.lead}
`;
const edgeCalls = list => list.map(e => `edge add demo-rig ${e} --json`);
const TEAM_EDGES = edgeCalls(["dev.review dev.build2 --kind can_observe", "orch.lead dev.build2 --kind delegates_to", "dev.build2 orch.lead --kind escalates_to",
  "dev.review dev.build3 --kind can_observe", "orch.lead dev.build3 --kind delegates_to", "dev.build3 orch.lead --kind escalates_to",
  "dev.review2 dev.build --kind can_observe", "dev.review2 dev.build2 --kind can_observe", "dev.review2 dev.build3 --kind can_observe",
  "orch.lead dev.review2 --kind delegates_to", "dev.review2 orch.lead --kind escalates_to"]);

// A Pi rig with the older seat names, a review pod, an env block per seat, block-style edges and empty pod lists.
const pi = (id, model, role, extra = "") => `      - id: ${id}\n        agent_ref: "local:../../agents/pi-seat"\n        runtime: pi-tui\n        profile: default\n        model: ${model}\n        cwd: "."\n${extra}        env:\n          PI_TUI_ROLE: ${role}\n`;
const PI = `version: "0.2"
name: pi-rig
pods:
  - id: lead
    label: Lead
    members:
${pi("owner", "gw/model-a:medium", "lead")}    edges: []
  - id: dev
    label: Development
    members:
${pi("impl", "gw/model-b:high", "implementer")}    edges: []
  - id: review
    label: Review
    members:
${pi("r1", "gw/model-c:high", "review", "        restore_policy: resume_if_possible\n")}    edges: []
edges:
  - kind: delegates_to
    from: lead.owner
    to: dev.impl
  - kind: can_observe
    from: review.r1
    to: dev.impl
`;
const BUDGET = { ok: true, reasons: [], available_gb: 8, budget: { seat_gb: 0.5, headroom_gb: 3 } };

// A task dir inside a synthetic workspace, with a fake `rig` on PATH and a fake `bin/fleet`. Both read their
// behaviour from files at run time, so a test can change it between two runs.
function setup(spec, { fleet = BUDGET, noFleet = false, live = [], refuse = [], invalid = false } = {}) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "rig-arena-test-"))), at = (...p) => path.join(root, ...p);
  const task = at("orgs", "o", "projects", "p", "tasks", "t"), file = path.join(task, "rig.yaml");
  for (const d of [task, at("bin"), at("stub")]) fs.mkdirSync(d, { recursive: true });
  const put = (name, text) => fs.writeFileSync(at(name), text);
  put("workspace.yaml", "schema: test\n");
  put("fleet.json", JSON.stringify({ ok: true, data: fleet }));
  put("live.json", JSON.stringify(live.map(logicalId => ({ logicalId }))));
  put("refuse", refuse.join("\n") + "\n");
  if (invalid) put("invalid", "");
  fs.writeFileSync(file, spec);
  if (!noFleet) fs.writeFileSync(at("bin", "fleet"), `#!/bin/sh\necho "$@" >> "${root}/fleet.calls"\ncat "${root}/fleet.json"\n`, { mode: 0o755 });
  fs.writeFileSync(at("stub", "rig"), `#!/bin/sh
R="${root}"
echo "$@" >> "$R/rig.calls"
while IFS= read -r p; do [ -n "$p" ] || continue; case "$*" in *"$p"*) echo '{"ok": false, "error": "refused"}'; exit 1;; esac; done < "$R/refuse"
case "$1" in
  ps) cat "$R/live.json"; exit 0;;
  spec) cp "$3" "$R/validated.yaml"; if [ -f "$R/invalid" ]; then echo "not valid"; exit 1; fi;;
  add) cp "$4" "$R/$(basename "$4")";;
esac
echo '{"ok": true}'
`, { mode: 0o755 });
  const read = name => { try { return fs.readFileSync(at(name), "utf8"); } catch { return ""; } };
  const calls = () => read("rig.calls").trim().split("\n").filter(Boolean).map(c => c.replace(/ \S+\/(\w+\.member\.yaml) /, " $1 "));
  const run = (cmd, ...a) => spawnSync(process.execPath, [S, cmd, file, ...a], { env: { PATH: `${at("stub")}:${process.env.PATH}`, HOME: root }, encoding: "utf8" });
  return { root, task, file, run, put, read, calls, spec: () => fs.readFileSync(file, "utf8"), changes: () => calls().filter(c => /^(add|edge add) /.test(c)), forget: () => fs.rmSync(at("rig.calls"), { force: true }) };
}
const json = r => JSON.parse(r.stdout);
const rows = text => text.split("\n").sort();
const addCall = (s, rig, pod, id) => `add ${rig} ${pod} ${id}.member.yaml --rig-root ${s.task} --json`;

test("plan clones the writer twice and the reviewer once, each with the edges of its model", () => {
  const s = setup(TEAM), r = s.run("plan", "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = json(r);
  assert.equal(out.rig, "demo-rig");
  assert.deepEqual(out.add.map(a => [a.seat, a.clonedFrom, a.role, a.model]), [
    ["dev.build2", "dev.build", "writer", "model-b"], ["dev.build3", "dev.build", "writer", "model-b"], ["dev.review2", "dev.review", "judge", "model-a"]]);
  assert.deepEqual(out.edges.map(e => `edge add demo-rig ${e.from} ${e.to} --kind ${e.kind} --json`), TEAM_EDGES);
  assert.equal(s.spec(), TEAM, "plan writes nothing");
  assert.deepEqual(s.calls(), [], "plan asks the rig nothing");
});

test("apply validates a copy, starts each seat, wires every edge, and a second apply changes nothing", () => {
  const s = setup(TEAM), r = s.run("apply", "--model", "model-z");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /memory: 8 GB available, 6\.5 GB after 3 seats, headroom 3 GB/);
  assert.equal(s.read("fleet.calls").trim(), `launch-check --json --cwd ${s.task} -- seat launch dev-build@demo-rig --fresh`);
  const spec = s.spec(), calls = s.calls();
  assert.match(spec, / {6}- id: build2\n {8}agent_ref: "local:agents\/build"\n {8}runtime: claude-code\n {8}profile: default\n {8}model: model-z\n {8}cwd: "\."\n {6}- id: build3\n(?: {8}.*\n){3} {8}model: model-b\n/);
  assert.match(spec, / {6}- id: review2\n(?: {8}.*\n){5} {8}restore_policy: relaunch_fresh\n {4}edges:/);
  for (const line of TEAM.split("\n")) assert.ok(spec.includes(line), `kept: ${line}`);
  assert.match(calls[0], /^spec validate /);
  assert.ok(!calls[0].includes(s.task), "the spec is checked on a copy before the real file changes");
  assert.equal(s.read("validated.yaml"), spec, "the copy that was checked is the spec that was written");
  assert.deepEqual(calls.slice(1), ["ps --nodes --json --rig demo-rig", ...["build2", "build3", "review2"].map(id => addCall(s, "demo-rig", "dev", id)), ...TEAM_EDGES]);
  assert.equal(s.read("build2.member.yaml"), `id: build2\nagent_ref: "local:agents/build"\nruntime: claude-code\nprofile: default\nmodel: model-z\ncwd: ${JSON.stringify(s.task)}\n`);
  s.forget();
  const again = s.run("apply");
  assert.equal(again.status, 0);
  assert.match(again.stdout, /^nothing to add/);
  assert.deepEqual(s.calls(), []);
  assert.equal(s.spec(), spec);
});

test("a Pi rig with the older names: impl2, impl3 and r2, the env block kept, block-style edges read", () => {
  const s = setup(PI);
  assert.equal(s.run("apply", "--skip-memory-check").status, 0);
  const spec = s.spec();
  assert.equal(s.read("fleet.calls"), "", "--skip-memory-check asks fleet nothing");
  assert.match(spec, / {6}- id: impl3\n(?: {8}.*\n){5} {8}env:\n {10}PI_TUI_ROLE: implementer\n {4}edges: \[\]/);
  assert.match(spec, / {6}- id: r2\n(?: {8}.*\n){5} {8}restore_policy: relaunch_fresh\n {8}env:\n {10}PI_TUI_ROLE: review\n/);
  assert.match(spec, /\n {4}to: dev\.impl\n {2}- \{kind: delegates_to, from: lead\.owner, to: dev\.impl2\}\n/);
  assert.match(spec, /\n {2}- \{kind: can_observe, from: review\.r2, to: dev\.impl3\}\n$/);
  assert.deepEqual(s.changes().filter(c => c.startsWith("add")), [addCall(s, "pi-rig", "dev", "impl2"), addCall(s, "pi-rig", "dev", "impl3"), addCall(s, "pi-rig", "review", "r2")]);
  assert.equal(s.read("r2.member.yaml").split("\n").slice(-3).join("\n"), "env:\n  PI_TUI_ROLE: review\n");
});

test("a rig that has the seats gets only what is missing", () => {
  const s = setup(TEAM);
  s.run("apply");
  s.forget();
  assert.deepEqual(json(s.run("apply", "--writers", "4", "--json")).added, ["dev.build4"]);
  assert.deepEqual(s.changes(), [addCall(s, "demo-rig", "dev", "build4"), ...edgeCalls(["dev.review dev.build4 --kind can_observe", "dev.review2 dev.build4 --kind can_observe",
    "orch.lead dev.build4 --kind delegates_to", "dev.build4 orch.lead --kind escalates_to"])]);
});

test("refusals write nothing and start nothing", () => {
  const usage = (...a) => { const s = setup(TEAM), r = s.run(...a); assert.equal(r.status, 2, r.stderr); assert.deepEqual(s.calls(), []); return r.stderr; };
  assert.match(usage("plan", "--writers", "9"), /2 to 6/);
  assert.match(usage("plan", "--bogus"), /unknown flag/);
  assert.match(usage("plan", "--model"), /needs a value/);
  const dir = setup(TEAM), onDir = spawnSync(process.execPath, [S, "plan", dir.task], { encoding: "utf8" });
  assert.equal(onDir.status, 2);
  assert.match(onDir.stderr, /no rig spec file at/);
  const refused = (spec, opts, ...a) => { const s = setup(spec, opts), r = s.run(...a); assert.equal(r.status, 1, r.stdout); assert.equal(s.spec(), spec); assert.deepEqual(s.changes(), []); return r.stderr; };
  assert.match(refused(TEAM.replace("- id: build\n", "- id: writer\n"), {}, "apply"), /no build seat/);
  assert.match(refused(TEAM.replace("- id: review\n", "- id: critic\n"), {}, "apply"), /no review seat .* --no-judge/);
  assert.match(refused(TEAM.replace("    edges:\n      - {kind: can_observe, from: review, to: build}\n", "    edges: [{kind: can_observe, from: review, to: build}]\n"), {}, "apply"), /line \d+: an inline edges list/);
  assert.match(refused(TEAM.replace("  - id: dev\n    label: Development\n", "  - label: Development\n    id: dev\n"), {}, "apply"), /a pod that does not start with "- id:"/);
  assert.match(refused(TEAM.replace("- {kind: escalates_to, from: dev.review, to: orch.lead}", "- {kind: escalates_to, from: dev.review}"), {}, "apply"), /an edge this tool cannot read/);
  assert.match(refused(TEAM.replace('      - id: qa\n        agent_ref: "local:agents/qa"\n', '      - agent_ref: "local:agents/qa"\n        id: qa\n'), {}, "apply"), /a member that does not start with "- id:"/);
  assert.match(refused(TEAM, { fleet: { ...BUDGET, available_gb: 4 } }, "apply"), /not enough memory for 3 seats: 4 GB available, 2\.5 GB after, headroom 3 GB/);
  assert.match(refused(TEAM, { fleet: { ...BUDGET, ok: false, reasons: ["swap 6.2/8.0 GB, at or over the 4 GB ceiling"] } }, "apply"), /over its memory budget: swap 6\.2\/8\.0 GB/);
  assert.match(refused(TEAM, { noFleet: true }, "apply"), /cannot check memory: no bin\/fleet/);
  assert.match(refused(TEAM, { invalid: true }, "apply"), /does not validate, nothing written: not valid/);
  assert.match(refused(TEAM, {}, "section"), /one writer: run apply first/);
  const bare = setup(TEAM), none = spawnSync(process.execPath, [S, "apply", bare.file], { env: { PATH: path.join(bare.root, "bin"), HOME: bare.root }, encoding: "utf8" });
  assert.equal(none.status, 1);
  assert.match(none.stderr, /the rig command is not on PATH/);
  assert.equal(bare.spec(), TEAM);
});

test("a host with no memory budget is not refused, and --no-judge adds writers only", () => {
  const s = setup(TEAM.replace("- id: review\n", "- id: critic\n"), { fleet: { ok: true, budget: null, lines: [] } });
  const r = s.run("apply", "--no-judge", "--writers", "2");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /added dev\.build2[\s\S]*memory: this host has no memory_budget; not checked/);
  assert.deepEqual(s.changes().filter(c => c.startsWith("add")), [addCall(s, "demo-rig", "dev", "build2")]);
  assert.doesNotMatch(s.spec(), /build3|critic2|review2/);
});

test("a seat the rig refuses is not written, and the next apply adds the rest", () => {
  const clean = setup(TEAM);
  clean.run("apply");
  const s = setup(TEAM, { refuse: ["/build3.member.yaml"] }), r = s.run("apply");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /added dev\.build2[\s\S]*NOT ADDED dev\.build3[\s\S]*FAILED dev\.build3: .*refused[\s\S]*FAILED dev\.review2: skipped after an earlier failure[\s\S]*run apply again/);
  assert.doesNotMatch(r.stdout, /next: fleet rig-lint/);
  assert.match(s.spec(), /- id: build2\n/);
  assert.doesNotMatch(s.spec(), /build3|review2/);
  assert.deepEqual(s.changes().filter(c => c.startsWith("edge")), TEAM_EDGES.filter(e => !/build3|review2/.test(e)), "only the edges of a seat the rig took");
  s.put("refuse", "\n");
  s.forget();
  assert.equal(s.run("apply").status, 0);
  assert.deepEqual(s.changes().filter(c => c.startsWith("add")), [addCall(s, "demo-rig", "dev", "build3"), addCall(s, "demo-rig", "dev", "review2")]);
  assert.deepEqual(rows(s.spec()), rows(clean.spec()), "the two runs end where one clean run ends");
});

test("edges the rig refuses are not written, and the next apply wires them", () => {
  const clean = setup(TEAM);
  clean.run("apply");
  const s = setup(TEAM, { refuse: ["edge add demo-rig dev.review2 dev.build3", "edge add demo-rig orch.lead dev.review2", "edge add demo-rig orch.lead dev.build2"] }), r = s.run("apply");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAILED edge can_observe dev\.review2 -> dev\.build3: .*refused/);
  assert.match(r.stdout, /FAILED edge delegates_to orch\.lead -> dev\.review2: .*refused/);
  assert.doesNotMatch(s.spec(), /from: review2, to: build3|from: orch\.lead, to: dev\.(review2|build2)/);
  assert.match(s.spec(), /from: review2, to: build2/);
  s.put("refuse", "\n");
  s.forget();
  assert.equal(s.run("apply").status, 0);
  assert.deepEqual(s.changes(), edgeCalls(["orch.lead dev.build2 --kind delegates_to", "dev.review2 dev.build3 --kind can_observe", "orch.lead dev.review2 --kind delegates_to"]));
  assert.deepEqual(rows(s.spec()), rows(clean.spec()));
});

test("a seat that already runs but is missing from the spec is written in and not started again", () => {
  const s = setup(TEAM, { live: ["dev.build", "dev.build2"] }), r = s.run("apply");
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /dev\.build2 already runs: written into rig\.yaml, not started again/);
  assert.match(r.stdout, /memory: 8 GB available, 7\.0 GB after 2 seats/);
  assert.deepEqual(s.changes().filter(c => c.startsWith("add")), [addCall(s, "demo-rig", "dev", "build3"), addCall(s, "demo-rig", "dev", "review2")]);
  assert.match(s.spec(), /- id: build2\n/);
  assert.deepEqual(s.changes().filter(c => c.startsWith("edge")), TEAM_EDGES);
});

test("comments, a block scalar and line endings in the spec survive", () => {
  const messy = TEAM
    .replace('        model: model-b\n        cwd: "."\n      - id: qa', '# a note at the left margin\n        model: model-b\n        # only this seat writes\n        cwd: "."\n        env:\n          NOTE: |\n            # Role\n            build it\n      - id: qa')
    .replace("    members:\n      - id: build\n", '    members:   # the team\n      - id: "build"   # the writer\n')
    .replace("  - {kind: delegates_to, from: orch.lead, to: dev.review}\n", "# reviewers\n  - {kind: delegates_to, from: orch.lead, to: dev.review}\n");
  for (const mark of ["# a note at the left margin", "# the team", "# the writer", "# reviewers"]) assert.ok(messy.includes(mark), mark);
  const s = setup(messy), r = s.run("apply");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const spec = s.spec();
  for (const line of messy.split("\n")) assert.ok(spec.includes(line), `kept: ${line}`);
  assert.match(spec, / {6}- id: build2\n {8}agent_ref: "local:agents\/build"\n {8}runtime: claude-code\n {8}profile: default\n {8}model: model-b\n {8}cwd: "\."\n {8}env:\n {10}NOTE: \|\n {12}# Role\n {12}build it\n {6}- id: build3\n/);
  assert.equal(s.read("build3.member.yaml"), `id: build3\nagent_ref: "local:agents/build"\nruntime: claude-code\nprofile: default\nmodel: model-b\ncwd: ${JSON.stringify(s.task)}\nenv:\n  NOTE: |\n    # Role\n    build it\n`);
  assert.deepEqual(s.changes().filter(c => c.startsWith("edge")), TEAM_EDGES, "an edge after a comment is still cloned");
  const crlf = setup(TEAM.replace(/\n/g, "\r\n"));
  assert.equal(crlf.run("apply").status, 0);
  assert.equal(crlf.spec().replace(/\r\n/g, "").includes("\n"), false, "every line keeps its CRLF ending");
  assert.match(crlf.spec(), /- id: review2\r\n/);
});

test("section names this rig's seats: the last reviewer judges, the first keeps the verdict", () => {
  const s = setup(TEAM);
  s.run("apply");
  const text = s.run("section").stdout;
  assert.match(text, /^## Arena\n/);
  assert.match(text, /This rig has 3 writers: `dev\.build`, `dev\.build2`, `dev\.build3`\./);
  assert.match(text, /\| Cross-judge \| `dev\.review2`, read-only, in a new conversation \|/);
  assert.match(text, /\| Verify \| `dev\.qa`, then `dev\.review` \|/);
  assert.match(text, /\| Frame \| `orch\.lead` \|/);
  assert.doesNotMatch(text, /\{\{/);
  const solo = setup(TEAM.replace("- id: review\n", "- id: critic\n"));
  solo.run("apply", "--no-judge");
  assert.match(solo.run("section").stdout, /\| Cross-judge \| none: this rig has one review seat/);
});

test("a running seat that is not a copy of its model, or is stopped, is refused and not written", () => {
  const s = setup(TEAM);
  s.put("live.json", JSON.stringify([{ logicalId: "dev.build2", runtime: "claude-code", model: "model-b", sessionStatus: "stopped" }, { logicalId: "dev.review2", runtime: "codex", model: "model-q", sessionStatus: "running" }]));
  const r = s.run("apply");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAILED dev\.build2: it is in the rig but stopped: start or remove it/);
  assert.match(r.stdout, /FAILED dev\.review2: a seat of that name runs with runtime codex, model model-q, so it is not a copy of dev\.review: write it into rig\.yaml by hand/);
  assert.equal(s.spec(), TEAM);
  assert.deepEqual(s.changes(), []);
  const same = setup(TEAM);
  same.put("live.json", JSON.stringify([{ logicalId: "dev.build2", runtime: "claude-code", model: "model-b", sessionStatus: "running" }]));
  assert.equal(same.run("apply").status, 0);
  assert.match(same.spec(), /- id: build2\n/);
  assert.deepEqual(same.changes().filter(c => c.startsWith("add")), [addCall(same, "demo-rig", "dev", "build3"), addCall(same, "demo-rig", "dev", "review2")]);
  const junk = setup(TEAM);
  junk.put("live.json", "not json");
  assert.match(junk.run("apply").stdout, /running seats could not be read/);
});

test("--model lands on one writer, also when the run is repeated", () => {
  const clean = setup(TEAM);
  clean.run("apply", "--model", "model-z");
  const s = setup(TEAM, { refuse: ["/build3.member.yaml"] });
  assert.equal(s.run("apply", "--model", "model-z").status, 1);
  s.put("refuse", "\n");
  const again = s.run("apply", "--model", "model-z");
  assert.equal(again.status, 0, again.stdout + again.stderr);
  assert.match(again.stdout, /a writer already runs model-z: --model is not used again/);
  assert.equal(s.spec().split("model: model-z").length, 2, "one writer on the other model");
  assert.deepEqual(rows(s.spec()), rows(clean.spec()));
  assert.equal(s.run("apply", "--model", "model-z").status, 0, "the same command once more is still fine");
  const none = s.run("plan", "--model", "model-y");
  assert.equal(none.status, 1);
  assert.match(none.stderr, /--model has no new writer to go on/);
});

test("a symlinked spec is written at its target, and the seats run in the folder of the link", () => {
  const s = setup(TEAM), target = path.join(s.root, "shared.yaml");
  fs.renameSync(s.file, target);
  fs.symlinkSync(target, s.file);
  assert.equal(s.run("apply").status, 0);
  assert.ok(fs.lstatSync(s.file).isSymbolicLink(), "the link is still a link");
  assert.match(fs.readFileSync(target, "utf8"), /- id: review2\n/);
  assert.equal(s.read("fleet.calls").trim(), `launch-check --json --cwd ${s.task} -- seat launch dev-build@demo-rig --fresh`);
  assert.deepEqual(s.changes().filter(c => c.startsWith("add")), ["build2", "build3", "review2"].map(id => addCall(s, "demo-rig", "dev", id)));
  assert.ok(s.read("build2.member.yaml").includes(`cwd: ${JSON.stringify(s.task)}\n`));
});

test("a seat is never wired to itself, and a seat in another pod than the first keeps its edges", () => {
  const two = setup(TEAM), row = "      - {kind: can_observe, from: review, to: build2}\n";
  two.run("apply", "--writers", "2", "--no-judge");
  assert.ok(two.spec().includes(row));
  fs.writeFileSync(two.file, two.spec().replace(row, `${row}      - {kind: collaborates_with, from: build, to: build2}\n`));
  const pair = json(two.run("plan", "--writers", "2", "--no-judge", "--json"));
  assert.deepEqual([pair.add, pair.edges], [[], []]);
  const split = PI.replace("    edges: []\n  - id: review\n    label: Review", `${pi("review", "gw/model-c:high", "review")}    edges: []\n  - id: review\n    label: Review`) + "  - kind: escalates_to\n    from: dev.review\n    to: lead.owner\n";
  const out = json(setup(split).run("plan", "--json"));
  assert.deepEqual(out.add.map(a => a.seat), ["dev.impl2", "dev.impl3"], "two reviewers already: no new judge");
  assert.deepEqual(out.notes, ["review.r1 is in another pod than dev.review: its edges are left as they are"]);
  assert.deepEqual(out.edges.filter(e => e.from === "review.r1").map(e => e.to), ["dev.impl2", "dev.impl3"]);
});

test("the spec keeps its file mode, and a folder that cannot be written stops the run before a seat starts", { skip: process.getuid && process.getuid() === 0 ? "runs as root" : false }, () => {
  const s = setup(TEAM);
  fs.chmodSync(s.file, 0o600);
  assert.equal(s.run("apply").status, 0);
  assert.equal(fs.statSync(s.file).mode & 0o777, 0o600);
  assert.equal(fs.existsSync(`${s.file}.rig-arena`), false);
  const locked = setup(TEAM);
  fs.chmodSync(locked.task, 0o555);
  const r = locked.run("apply");
  fs.chmodSync(locked.task, 0o755);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /cannot write .*rig\.yaml, nothing started/);
  assert.deepEqual(locked.changes(), []);
  assert.equal(locked.spec(), TEAM);
});

const realRig = spawnSync("rig", ["spec", "validate", "--help"], { encoding: "utf8" }).status === 0;
test("the installed rig accepts the fixtures and what apply writes", { skip: realRig ? false : "no rig on PATH" }, () => {
  for (const fixture of [TEAM, PI]) {
    const s = setup(fixture), real = () => spawnSync("rig", ["spec", "validate", s.file], { encoding: "utf8" });
    assert.equal(real().status, 0, `the fixture is a valid rig spec: ${real().stdout}`);
    assert.equal(s.run("apply", "--skip-memory-check").status, 0);
    assert.equal(real().status, 0, real().stdout + real().stderr);
  }
});
