---
name: prototype
description: "Replace a spec with a design-first prototype before an AI agent builds: a 3-line brief, 3 visual directions, 2-3 core journeys, clickable screens, then a build plan inferred from the designs. Use when starting a new app, product, or feature with AI agents, before writing a spec; or when the user says 'prototype first', 'design first', 'don't write a spec', 'replace specs with designs', 'prototype then plan', or 'stop writing specs'. Not for implementing an already-decided plan (vd:plan / vd:cook), polishing an existing UI (vd:uiuxdesign), or a one-screen mock with no journeys (vd:opendesign)."
license: MIT
argument-hint: "[product idea] [optional reference image]"
metadata:
  author: vanducng
  version: "0.1.0"
  attribution: "Five-step design-first method from Chris Ashby, Build Great Products: https://www.youtube.com/watch?v=ddcydLvfvTo (Stop writing specs for agents, start prototyping first)"
---

# Prototype

Design and prototype the product, then infer a short build plan from those designs. Do not start from a markdown spec of architecture, journeys, or onboarding. The spec does not disappear: it becomes a plan derived from what you can already see.

Source: Chris Ashby, [Stop writing specs for agents, start prototyping first](https://www.youtube.com/watch?v=ddcydLvfvTo). He ran this in Claude Design (`/design` in the Claude Code desktop app). The skill is tool-agnostic: Claude Design, HTML screens, FigJam, or any clickable surface the session has. Tool notes: [`references/pitfalls.md`](references/pitfalls.md).

## Hard rules

1. **Steps in order.** Journeys before screens. Screens before a build plan.
2. **Gate after every step.** Show the output. Wait for an explicit yes (or a one-line style pick). "Sounds good" and silence are not yes.
3. **No production source** until the user starts phase 0 of the build plan.
4. **Designs are the source of truth.** Infer the plan from screens and flows, not from a prose spec.
5. **Do not claim measured speedups.** Ashby asserts a design-first loop builds better AI projects; this skill does not treat that as a measured result.

## Artifacts

If hook context shows `Feature: none`, first run `node <workbench>/scripts/records.cjs init --id <slug>` (`<workbench>` is the `vd:workbench` skill's directory; in a rig run `resolve` instead, `init` refuses there), then use `reports/plans/` and `reports/visuals/` in the record folder it prints as `Plans:` and `Visuals:`. `{dir}` is `prototype-{YYYYMMDD-HHMM}-{slug}` on both roots. Announce paths in the first reply. If `Plans:` / `Visuals:` are missing, ask once where to put them.

| Step | Root | File |
| --- | --- | --- |
| 1 | `Plans:` | `{dir}/brief.md` |
| 2-4 | `Visuals:` | `{dir}/style.md`, journey boards, screens |
| 5 | `Plans:` | `{dir}/build-plan.md` |

## Workflow

Announce "prototype, step 1 of 5". One step per turn after that.

### 1. Customer, outcome, and shape

**Output: a 3-line brief.** Before any screen: who it is for, what they achieve, what kind of product it is. Check that the **shape fits the moment of use**. Fixing this first is how you avoid feature bloat.

```markdown
# Brief: {name}
- Customer: {who}
- Outcome: {what they achieve}
- Shape: {kind of product, and why it fits the moment of use}
```

Chatterbox example: parents of 2-5 year olds / never lose the funny things your kid says / iOS app, record in seconds on your phone.

**Gate:** "Is this the customer, outcome, and shape? Reply yes, or correct a line." Stop.

### 2. Design style options

**Output: one chosen style.** Generate **3 genuinely different** directions (not three palettes of the same layout). If the user has a reference image, use that one image plus a short style description. They pick **by how it feels**, with a one-line why.

Then replace generic fonts: keep the direction, ask for **3 font pairings**, pick for readability and character. Defaults read as vibe-coded AI slop unless you steer them. Pairing tells: [`references/pitfalls.md`](references/pitfalls.md).

Write `style.md`: direction name, one-line why, font pairing, colour / type / spacing tokens.

**Gate:** "Direction {name}, fonts {pairing}. Yes to lock this style, or pick another?" Stop.

### 3. Core user journeys

**Output: journey map.** The **2-3 journeys the product must nail. Everything else waits.** Extra journeys may be listed; only the core ones get flows now.

For each, a **simple flow diagram**: screens, decisions, alternate paths, saved outcomes. Map flows before screens.

For a paid mobile app, first-run is usually one of the 2-3. Ashby puts the aha moment (first successful loop) **before** the paywall.

**Gate:** "Are these the 2-3 journeys to nail? Yes, or drop/swap one." Stop.

### 4. Prototype the flows

**Output: clickable prototype.** Screens for each mapped journey in the chosen style. Tap through like a user. Catch missing states while design is cheap: permission denied, empty input, retry / redo, not-now, errors. Optionally wire screens so they are clickable. Apply copy and flow edits on the boards, not later in code.

**Gate:** "Tap through the prototype. List any missing state you hit. Yes to freeze screens, or name the fix." Stop.

### 5. Build plan from the designs

**Output: a plan the agent cannot misread.** Load [`references/build-plan.md`](references/build-plan.md). Give only the user's **pinned** tech; let the model recommend the rest. The plan includes stack table, data model, style tokens, phases from **phase 0**, each task pointing at a screen, every step-4 state present. Show recommended rows so the user can swap tools they know.

**Gate:** "Build plan at `{path}`. Start phase 0, edit the stack, or stop here?" Stop. Implementation is `vd:cook` (or `vd:plan` if this must land in an existing repo). This skill does not write app code.

## When not to use this

- Decided approach, needs an engineering sequence: `vd:plan`.
- Want still foggy (no customer, no outcome): `vd:interview`, then come back.
- Backend-heavy or API work with little UI: a written spec may still be cheaper. Say so; offer `vd:plan` or `vd:apidesign`.
- Polishing an existing product UI: `vd:uiuxdesign` / `vd:better-ui`.

Ashby's video stops at the plan; it does not show the finished build. The example is a visual consumer mobile app.
