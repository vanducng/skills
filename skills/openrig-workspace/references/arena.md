# Arena: several writers on one slice

An arena builds one slice with several writers at once. A judge scores the results, the lead picks one as the base, its writer grafts in the best parts of the others, and that one branch goes through QA, review and a single pull request. The method is the [pstack arena skill](https://github.com/backnotprop/pstack/blob/main/skills/arena/SKILL.md), mapped onto a team rig's seats.

Use it when one attempt could lock in the wrong shape: a new page, an API, a data model, a query. Do not use it for a fix with one obvious shape. It costs about as many times the tokens as there are candidates, for one shipped result, so it also suits a window where unused allowance would be lost.

## Set a rig up

Run this from the operator session or the rig's human seat, in the task dir. The rig must be a running team rig: a lead, a build seat and a review seat.

```bash
A="$HOME/skills/skills/openrig-workspace/scripts/rig-arena.cjs"
node "$A" plan rig.yaml                 # what is missing; writes nothing
node "$A" apply rig.yaml                # starts the seats, wires the edges, records both in rig.yaml
"$PROJECTS_ROOT/bin/fleet" rig-lint rig.yaml
node "$A" section rig.yaml              # the Arena section for the task AGENTS.md
```

1. **Plan.** By default the rig ends with three writers and one judge. `--writers <n>` sets the number of writers (2 to 6). `--model <id>` puts one new writer on another model, so the candidates differ by more than chance; when a writer already runs that model it is not used again. `--rig <name>` names the running rig when the spec's `name:` is not its name. `--no-judge` adds writers only. A rig that already has two review seats gets no new judge.
2. **Apply.** Each new seat is a copy of the rig's first build or review seat: same runtime, role, model and edges, so it works for a native rig and a Pi rig alike. A writer or reviewer the rig already has, in the first one's pod, also gets any edge of the first one it lacks; one in another pod is named and left alone. The script validates the new spec on a copy, checks the memory budget itself (`rig-launch` does not count `rig add`), then starts each seat and wires each edge, and writes one into `rig.yaml` only once the rig has it. A refusal exits 1 with `rig.yaml` still true to the rig; run `apply` again and it adds only what is missing. A seat that already runs but is missing from `rig.yaml` is written in when its runtime and model are the clone's. One that differs or is stopped is refused: write it into `rig.yaml` or remove it by hand first. A spec it cannot read safely (an inline edge list, a pod that does not start with `- id:`) is refused before anything changes.
3. **Lint.** After `--no-judge` the rig has no judge: its one reviewer keeps the verdict only, the lead scores alone, and the rest of this step about a judge does not apply. Otherwise the judge is the rig's last review seat: the new clone, or the second reviewer the rig already had. A judge cloned from the reviewer keeps the reviewer's model family, so a rig whose reviewer is outside the builders' family stays clean. Where the reviewer holds a family waiver in `rig.lint.yaml`, the judge needs its own entry, in the operator's words. A writer given `--model` must not land in the review seats' family without one.
4. **Brief.** Paste the output of `section` into the task `AGENTS.md`, above any OpenRig managed block, and add the new seats to its seat table. Running seats do not read the file again: name the section in every arena item. The judge scores each arena in a new conversation, so nothing from an earlier arena or from a candidate's build colours the score.
5. **Tell the lead.** One queue row signed `captain@global` to the lead seat, saying which slices run as arenas, how many candidates by default, until when, and what stays unchanged (who merges, that candidates never push, the hotspot rule). Record the operator's ask in the mission `PROGRESS.md`.
6. **Check.** `rig ps --nodes --rig <rig>` shows every seat `run`; on a Pi rig also `fleet/bin/pi-rig-check <rig>`.

## How a slice runs

The steps, who does each and the record they leave are in [arena-section.md](arena-section.md), the text `section` fills with the rig's seat names. In short: frame (the lead writes a rubric the candidates never see), fan out (same queue text to each candidate), cross-judge, pick, graft, verify.

Names keep one writer per worktree and one slice id everywhere:

| Thing | Form |
|---|---|
| Candidate worktree | `$PROJECTS_ROOT/.worktrees/<repo>-<slice-id>-c<n>/` |
| Candidate branch | `<slice branch>-c<n>`, local only; the base takes the slice's branch name before the push |
| Rubric, judge's scores, synthesis note | the slice's `reports/arena-rubric.md`, `reports/arena-judge.md`, `reports/arena.md` |

## A token window

When the reason is an allowance that resets at a known time, say the time in the lead's row. Until then every page-sized slice runs as an arena and no writer or reviewer sits idle: while one arena is with the judge or in graft, the lead starts the next or hands free writers single-writer work. After the time, arenas in flight finish, and a new slice gets an arena only when its shape is open.

## Limits

- The verdict stays with the rig's first review seat on fresh context. The judge's score never replaces it, and no seat judges a head it wrote.
- Slices that share hotspot files still run one after another. Candidates of the same slice do not conflict, because only the grafted branch is pushed. A later slice's candidates start from the last grafted head when its pull request has not merged yet.
- Each candidate runs its own local gate, so memory and ports are used once per candidate. A stack runs only while proving something.
- The lead reads every candidate's diff. Past four candidates the lead, not the writers, is the limit.

## Undo

Stop routing arenas and let the ones in flight finish. Then:

1. For each added seat with no open queue row: `rig remove <rig id> <pod.member>` (`--fallback <seat>` moves its open rows first), then delete its member block and every edge row that names it from `rig.yaml`.
2. `apply` may also have given a seat the rig already had an edge of the first writer or reviewer. Its output listed each one under `edges added`, and they stay after step 1. Keep one that seat should have had anyway. To take one out: `rig edge add <rig> <from> <to> --kind <kind> --plan --json` prints its id without writing, `rig edge remove <rig> <edge id>` removes it, then delete its row from `rig.yaml`.
3. Delete the Arena section from the task `AGENTS.md` and the seats from its seat table.
