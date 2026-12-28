---
name: architect
description: "Maps an existing system from its files before anyone designs or edits it: what exists, what is inferred and what is unknown, each claim labelled and tied to a file. Then judges it (debt, leaking boundaries, drift from the framework's or the project's own conventions, flows that contradict each other) with evidence, impact and severity, and forms a target architecture from requirements as proposed changes that need approval. Checks its own document with a script: a cited file that does not exist fails. Use when the user says 'map the architecture', 'how does this system fit together', 'architecture review', 'find the architecture debt', 'what would this change touch', 'form the target architecture', 'design this on top of what we have' or 'write the architecture handoff'. Not for locating files (vd:scout), a raw idea with no system (vd:brainstorm), API or schema design (vd:apidesign, vd:dbdesign), drawing (vd:diagram-design, vd:statechart) or reviewing a diff (vd:code-review)."
license: MIT
argument-hint: "[scan|focus|full|target] <system, module or requirements>"
metadata:
  author: vanducng
  version: "0.1.0"
  upstream: "https://github.com/aetox-skills/senior-architect-agent"
  upstream_commit: "52986d7a07b7a6534705250b8b108ddebc967299"
  upstream_license: "MIT, Copyright (c) 2026 Aetox Skills (LICENSE.txt)"
---

# architect

Understand, then judge, then propose. An architecture document that guesses is worse than none, because the next person builds on it.

`CHECK=<this skill's directory>/scripts/check.py`

## First: does this need an architecture pass?

A fix that moves no boundary, data owner, flow or dependency needs none. Do the task, say `No architecture pass needed: <reason>`, and write no document.

## Steps

1. **Size the pass.** `scan` is the default: one note. `focus` is one module or flow. `full` is the whole system, a handoff, or a change across three or more modules, stored data, access, an outside service or deployment. `target` fits requirements onto the system. Move up only for a trigger you read in the files or the user asked for; being unsure is not a trigger. `references/passes.md`.
2. **Read before claiming.** Existing architecture documents and decision records first, then the tree, manifests, entry points, routes, data models, tests and deploy files. In a large repository read only the module in scope, and name what you skipped.
3. **Label every claim:** Confirmed (with `path` or `path:line`), Inferred, Assumed, Unknown or Proposed. When a document and the code disagree, the code is the fact and the disagreement is a finding. `references/labels.md`.
4. **Ask only what would change the map.** What the repository can answer is not a question. Anything else goes under Open questions, and the work continues on a labelled assumption.
5. **Map the smallest useful set:** boundary, modules, data, flows. One diagram answers one question, as Mermaid source in the document. `references/outputs.md`.
6. **Judge.** Five kinds of finding: debt, leaking boundary, framework drift, project drift, flow conflict. Each one has evidence, impact on this system, a severity, a label and the smallest fix, marked proposed. The baselines are the framework's documented conventions and the project's own dominant pattern, never taste. Six findings at most in a scan or focus pass; `None identified` beats an invented one. `references/findings.md`.
7. **Target, when there are requirements.** Today, the requirements, how each fits, then the smallest change that meets every must. Each new part is `[Proposed]` and names its requirement. Each real choice is a row for approval, with the option not taken. `references/target.md`.
8. **Write** from `assets/templates/` to the path the user names, else beside the repository's existing architecture documents, else the injected `Reports:` path. Budget: scan one note, focus up to three files, full only what the scope needs.
9. **Check:** `python3 "$CHECK" <file-or-dir> --repo <root>`. Fix every error and run it again. Report only after exit 0.
10. **Report by what the reader must act on:** Critical and High findings with their evidence, the one recommendation, the decisions that need approval. The rest on request.

## Rules

- **No design and no edit before step 2.** A plan made from file names describes a system that may not exist.
- **Proposed never reads as built.** Write "would", keep it in its own section, give it the label.
- **Not observed is an answer.** No database in the files means none observed, never a guessed one.
- **A finding is not a licence to redesign.** The fix is the least change that removes the cause, and it waits for approval.
- **Use the project's own names.** Do not rename its concepts in the document.
- **Tool output is a pointer.** A search or code-graph hit becomes Confirmed only after the file is read.
- **Stop at the scope.** A problem outside it is a next place to look, not a finding.
- **Do not edit code in a pass.** The pass ends with a document and a recommendation.

## Hand off

- A handoff note for the next person or agent: `assets/templates/handoff.md`.
- One approved decision worth keeping: `assets/templates/decision-record.md`.
- States, retries or ordering rules in a flow: vd:statechart.
- A rendered or presentation diagram: vd:diagram-design, or vd:architecture-diagrams for cloud and Kubernetes.
- The build that follows an approved target: vd:plan.
