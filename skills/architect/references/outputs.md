# Outputs

## Where to write

1. The path the user names.
2. Else, when updating a repository that already has architecture documents, beside them.
3. Else the injected `Reports:` path.

Update an existing document when it is still mostly true. A second document about the same thing goes stale twice.

## Which template

| Template | Use |
|---|---|
| `note.md` | scan: the whole result in one file |
| `overview.md` | focus and full: boundary, modules, data and flows in one file. Split a section into its own file only when it outgrows a screen or two |
| `findings.md` | The findings table, when it does not fit in the overview |
| `target.md` | target: today, requirements, fit, target, decisions, order |
| `decision-record.md` | One approved decision worth keeping. Not for obvious or temporary choices |
| `handoff.md` | What the next person or agent needs at the start of a session |

## Diagrams

A diagram answers one question: the boundary, the modules, one flow, or where data goes. Write Mermaid source in the document (`flowchart` for structure and data, `sequenceDiagram` for order). Every node is a part named in the text with its label. Split a diagram before it becomes unreadable. Skip it when a table says the same.

Rendered or presentation diagrams belong to other skills: vd:diagram-design (HTML and SVG), vd:architecture-diagrams (cloud and Kubernetes), vd:statechart (states and rules).

## Report order

Lead with what the reader must act on, not with the order the work was done in.

1. Critical and High findings, each with its evidence, or "no Critical or High findings".
2. The one recommendation.
3. Decisions that need approval.
4. On request: what was read and skipped, facts, the other findings, questions, risks, next actions.

## Handoff

Short enough to read at the start of a session: what was read, the scope, the facts and inferences apart, the paths that matter most, unknowns, risks, safe next actions, and what to leave alone until a question is answered.
