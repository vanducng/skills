# Findings

Describing a system is half the work. The other half is naming what will hurt the next change.

## Five kinds

| Kind | Look for |
|---|---|
| Debt | One job done in two places, hidden coupling, a workaround that became permanent, a missing check |
| Leaking boundary | A layer doing another layer's job: a handler holding business rules, a page reading storage, shared state changed from several places |
| Framework drift | Code that works against the framework's documented way, or rebuilds what the framework gives |
| Project drift | Code that breaks the project's own dominant pattern for names, layout, errors or data access |
| Flow conflict | Two sources of truth for one value, a dependency cycle, a dead path, a flow that goes around a declared layer |

## Two baselines, no others

Judge against the framework's documented conventions and the project's own dominant pattern. Personal taste is not a baseline.

Find the dominant pattern before calling anything drift. One file doing X while nine do Y is drift. Five and five is an open question for the owner.

Trace a flow from its entry point to its data before judging it. A file name is not a trace.

## The table

```markdown
| # | Finding | Kind | Evidence | Impact | Severity | Label | Smallest fix (proposed) |
|---|---|---|---|---|---|---|---|
| 1 | Reports price orders with their own tax rate | Flow conflict | `src/routes/reports.js:7`, `src/services/pricing.js:1` | Revenue differs from the sum of order totals | High | Confirmed | Reports call the pricing service |
```

- **Evidence:** the files, with lines where one line shows it.
- **Impact:** what breaks, what becomes unsafe to change, or what the next person will get wrong, in this system. "Not best practice" is not an impact.
- **Severity:** Critical breaks correctness or contradicts the system's own flow. High makes change unsafe now. Medium taxes later work. Low is worth a note. Most debt is Medium.
- **Label:** Confirmed when read in the source, Inferred when it rests on structure alone.
- **Smallest fix:** the least change that removes the cause, pointing at the structure that stops it returning. It is proposed and needs approval. Do not design the full fix in the table.

## Not findings

- Style or naming with no convention behind it.
- Working code that is only unfamiliar.
- A scaling worry with no sign of present harm.
- Advice that fits any codebase.

Keep the list short: six findings at most in a scan or focus pass, and the checker counts them. Keep the ones that matter most for the change at hand and list the rest under Next actions as places to look. A bug that touches no boundary, flow or data owner (a missing input check, a weak id) belongs to a code review, not here. `None identified` is a valid result, and a softened or invented finding is not.

A finding is not a licence to redesign. Outside the scope, record a next place to look, not a finding.
