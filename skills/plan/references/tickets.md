# Cut a plan into tickets (`--tickets`)

Adapted from mattpocock/skills `to-tickets` (MIT, see [`tickets.LICENSE.txt`](tickets.LICENSE.txt)).

A ticket is one tracer-bullet slice an agent can take alone: a narrow but complete path through every layer it needs, demoable or verifiable on its own, small enough for one fresh context window. Each ticket names the tickets that **block** it. The work goes on the **frontier**: every ticket whose blockers are all done.

## Input

A plan dir written by this skill (`plan.md` plus `phase-XX-*.md`), or a spec or conversation that a plan has not covered yet. Read `plan.md` and every phase file first.

- **From a plan:** the phases table is the breakdown the user already approved. Cut one ticket per phase and take the blocking edges from its `Depends on` column (and each phase's `depends_on`). Do not quiz the user again; go straight to writing. Ask only when you change the shape on your own: a phase you split or merge, or an edge you add or drop. Then show that change and wait. A split or merge the user asked for is already approved: write it.
- **From a spec or conversation:** draft the slices, show them as a numbered list (title, blocked by, what it delivers) and ask whether the granularity and the edges are right. Write nothing until the user approves.

## Cutting rules

- **One phase, one ticket,** unless the phase is too big for one agent session (more than 5 files, an `and` in the title, two subsystems). Then split it into tickets that each land green, and say so.
- **Blockers are real gates only.** A ticket depends only on tickets it cannot start without. Two tickets built against the same frozen contract block neither each other; both wait on the contract ticket, and the ticket that joins them waits on both. Keep that parallelism: it is what lets two agents work at once.
- **Prefactor first.** A refactor that makes the change easy is its own first ticket.
- **Wide refactors are the exception to vertical slicing.** One mechanical change whose blast radius fans across the codebase (rename a column, retype a shared symbol) cannot land green as one ticket. Sequence it **expand, migrate, contract**:
  1. Expand: add the new form beside the old, so nothing breaks. No blockers.
  2. Migrate: one ticket per batch of call sites, sized by blast radius (per package or directory), each blocked only by the expand.
  3. Contract: remove the old form, blocked by every migrate batch.

  When even the batches cannot stay green alone, keep the order, let them share an integration branch, and block a final integrate-and-verify ticket on all of them; green is promised only there.

## Writing the tickets

Number the tickets `01`, `02`, ... in dependency order, blockers first, so a ticket is only ever blocked by lower numbers.

**Local files** (the default, and when there is no tracker): one file per ticket in `{plan-dir}/tickets/NN-<slug>.md`, never one combined file.

```markdown
# NN: <title, the verb first>

**What to build:** the end-to-end behaviour this ticket makes work, from the user's side, not a layer-by-layer list.

**Plan phase:** [phase-XX-<verb-noun>](../phase-XX-<verb-noun>.md)

**Blocked by:** 01, 03 (or "None (can start immediately)")

**Status:** ready-for-agent

- [ ] acceptance criterion, taken from the phase's Success Criteria
- [ ] the phase's Verify command passes
```

**A tracker:** Jira goes through the `jira` skill, GitHub through `gh`. Create in dependency order so each ticket can point at real keys, use the tracker's own blocking link where it has one, and otherwise put the keys on the **Blocked by** line. When asked only to draft (no tracker call), write the same local files, one per ticket, ready to paste. Never close or edit a parent issue.

Every ticket, local or tracked:

- **Names no person.** Owners, reviewers and requesters stay out, even when the plan names them; assignment is the tracker's job.
- **Links, never pastes.** Point at the phase file for the files and steps instead of copying paths and code that go stale. A link is a short markdown link, `[design review](https://...)`, never a bare URL. The one exception is a decision a prototype pinned down more precisely than prose can (a schema, a state machine, a type): inline the decision-rich part and say it came from the prototype.

## Hand off

List the ticket files (or keys) with their blockers as a table, and name the frontier: the tickets that can start now.
