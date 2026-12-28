# Target architecture from requirements

For requirements that must fit onto a system that already exists. The reader has to see three things apart: what is there, what is asked, and what would change.

## Steps

1. **Today.** Map only the parts the requirements touch, each line `[Confirmed: path]` or `[Inferred]`. Reuse existing architecture documents that still match the code.
2. **Requirements.** One row each, in the owner's words, with its source and whether it is a must. Split a requirement that hides two.
3. **Fit.** For each requirement: met today, met with a change, or not met. Cite the file that decides it.
4. **Target.** The smallest change that meets every must. Each new or changed part carries `[Proposed]`. Keep what works: a part that needs no change is not redrawn.
5. **Decisions.** Every choice with a real alternative is a row: the choice, the option not taken, why, and what it costs to undo. They need approval; nothing is decided by being written down.
6. **Order.** The steps to get there, each one shippable, the risky one first.

## Rules

- Do not propose a part no requirement needs. Name the requirement beside each proposed part.
- Prefer what the framework or the system already has over a new part.
- State what the target does not cover.
- A requirement that conflicts with another, or with a finding, goes to Open questions; do not resolve it silently.
- For rules about order, duplicates, retries or restarts, a statechart proves more than prose: hand that part to vd:statechart.

## Decisions table

```markdown
| # | Decision | Chosen | Not taken | Why | Cost to undo |
|---|---|---|---|---|---|
| 1 | Where export progress is kept | A row per export in the store | In memory | Must survive a restart (R2) | Low: one module |
```
