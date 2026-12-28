---
name: guide
description: "Catalog front door. Map an ask to the right vd: skill and the next hand-off so agents and humans do not memorize the catalog. Use when the user asks 'which skill', 'how do I start', 'what should I run', 'guide me', 'router', or when several skills could apply (review lenses, browser ladder, diagram picker, get-it-done paths)."
license: MIT
argument-hint: "[what you are trying to do]"
metadata:
  author: vanducng
  version: "0.1.6"
---

# Guide

This skill picks the next skill. It does not interview, plan, or edit source. Name one skill (plus a flag if needed), say why, and stop unless the user asks you to run it.

## Delivery spine

One path: **interview → brainstorm → plan → cook → ship**.

| If | Use |
|---|---|
| Who / why / success / out of scope is missing | `vd:interview` |
| A plan or idea needs its decisions walked | `vd:interview --grill` |
| Deciding will not fit one session | `vd:interview --wayfinder` |
| New ask needs a record and a proof contract | `vd:intake` → `vd:shape` |
| Want is clear, how is not | `vd:brainstorm` |
| New app/product/feature, before a spec | `vd:prototype` → `vd:cook` (phase 0 of the design-derived plan) |
| Approach is picked | `vd:plan` → `vd:cook` → `vd:code-review` → `vd:ship` |
| Something is broken | `vd:debug` → `vd:fix` |
| Stopping mid-task, a fresh session continues | `vd:session-handoff` |

## Three "just get it done" paths

| Path | Pick when |
|---|---|
| `vd:cook --quick` | Tight, no plan, one surface. You will still verify and test. |
| `vd:fix` | Known bug, narrow blast radius. `--quick` on cook covers similar ground. |

If two apply, prefer `vd:fix` for failures and `vd:cook --quick` for small builds.

## Review lenses

| Question | Skill |
|---|---|
| Ready to land? | `vd:code-review` (posts on a PR only with `--post`) |
| Does the change work, proven before and after? | `vd:verify` |
| Does it fit the codebase / is it slop? | `vd:code-review --refactor` (local) |
| Can it read easier with behavior frozen? | `vd:simplify` |
| What shape should this have had from day one? | `vd:simplify --aggressive` |
| What can an attacker do? | `vd:security` |
| Does this plan hold up? | `vd:plan --audit` |
| Deterministic owned reviewer CLI? | `vd:miucr` |

## Browser escalation

| Rung | Skill |
|---|---|
| Signed-in browsing in the user's own browser | `vd:aside-browser` |
| Persistent local Chrome, CDP, video, network mocks | `vd:agent-browser` (+ `vd:browser-profile` to launch) |
| Vendor-free raw-CDP traces | `vd:browser-trace` |
| Logged-in end-to-end flows | `vd:web-e2e` |
| Performance | `vd:web-perf` |

## Diagram picker

| Need | Skill |
|---|---|
| Explain the current topic in chat | `vd:show-me` |
| ASCII sketch | `vd:text-diagram` |
| Polished, accessible HTML/SVG with layout guidance | `vd:diagram-design` |
| AWS or Kubernetes architecture in draw.io | `vd:architecture-diagrams` |
| Any other editable draw.io diagram | `vd:drawio-skill` |
| Model-checked states: can this flow break a rule? | `vd:statechart` |

## Interface

| Need | Skill |
|---|---|
| Design-first prototype before writing a spec | `vd:prototype` |
| Unified web UI front door (build, redesign, steer, slop-detect, compose all UI skills) | `vd:frontend` |
| Design, build, or review a product UI (React/Next/TanStack/Tailwind/shadcn) | `vd:uiuxdesign` |
| Exact polish values: radius, shadows, press scale, icon motion | `vd:better-ui` |
| Whether motion should exist, easing, springs, popovers, drag | `vd:design-eng` |
| Which modern HTML/CSS/browser API to use, legacy-pattern scan | `vd:modern-web-guidance` |

## Discover / decide / iterate

| Need | Skill |
|---|---|
| Map the repo | `vd:scout` |
| Map and judge an existing system's architecture, or fit requirements onto it | `vd:architect` |
| Reverse engineer a shipped binary, `.app`, `.asar`, APK, or capture | `vd:reverse-eng` |
| Sync a projects workspace across fleet hosts | `vd:openrig-workspace` |
| Cited comparison of known options | `vd:research` |
| Edge cases / blast radius | `vd:scenario` |
| Mechanical quality grind | `vd:optimize-loop` |
| Which skill do I run? | this skill |

## Output

1. Restate the ask in one line.
2. Name **one** skill id (and flag).
3. One sentence why the neighbors are wrong.
4. The next hand-off after that skill finishes.

Do not load the target skill's body unless the user says to run it.

## Tie-break with jev (optional, pi only)

When exactly two candidates both plausibly fit and the tables above do not settle it, one `jev` call (if the harness exposes the tool) can break the tie: Choice over the tied candidates, criteria = each skill's "pick when" line, state = the ask restated in one line. Route: go with the winning option at probability ≥0.6; below that, prefer the spine default (`vd:fix` for failures, `vd:cook --quick` for small builds) and say the ask was ambiguous. If jev is unavailable or errors, decide inline - never block on it.
