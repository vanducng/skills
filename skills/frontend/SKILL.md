---
name: frontend
description: "Unified frontend and web UI front door - combines upstream Impeccable (pbakaus/impeccable: 24 steering verbs, 4 surface modes, craft floor, deterministic slop detector, live browser iteration) with vd:modern-web-guidance, vd:uiuxdesign, vd:better-ui, vd:design-eng, vd:opendesign, and vd:web-e2e. One skill to remember for building, redesigning, steering (bolder, quieter, distill, typeset, layout, colorize, harden, clarify, adapt, onboard, optimize, live), auditing, polishing, and slop-checking web interfaces. For a broad UI ask, read this before impeccable, vd:uiuxdesign or vd:better-ui. Use when the user says 'frontend', 'build UI', 'make this page better', 'impeccable', 'critique/audit/polish/harden/redesign this UI', 'bolder/quieter/distill', or 'check UI slop'. Not for backend-only work, static diagrams (vd:diagram-design), or marketing raster assets (vd:marketing-design)."
license: MIT
argument-hint: "[build|redesign|critique|audit|polish|bolder|quieter|distill|typeset|layout|colorize|harden|clarify|adapt|onboard|optimize|animate|delight|overdrive|live|generate|init|document|extract|detect] [target]"
metadata:
  author: vanducng
  upstream: "https://github.com/pbakaus/impeccable"
  attribution: "Unified frontend front door wrapping pbakaus/impeccable (Apache-2.0) and composing vd:modern-web-guidance, vd:uiuxdesign, vd:better-ui, vd:design-eng, and vd:opendesign"
  version: "0.1.0"
---

# Frontend

One front door for web UI work. Upstream `impeccable` (`pbakaus/impeccable`)
owns the deterministic slop detector, 24 steering playbooks,
`PRODUCT.md`/`DESIGN.md`, `shot`, and `live` mode. This skill owns the unified
pipeline across your frontend catalog: surface mode, platform-API-first, skill
precedence, and the deterministic slop + visual finish gate. Never restate
upstream Impeccable playbooks from memory - load the installed `impeccable`
skill for verb details.

## 1. Setup & Context

Check the upstream detector launcher once when missing or stale:

```bash
bash <this-skill-dir>/scripts/detect.sh --doctor
```

If missing or behind `4.13.x`, install or refresh upstream with
`npx -y impeccable@latest install` (or `npx -y impeccable@latest update`).
For new projects or full redesigns missing `PRODUCT.md` / `DESIGN.md`, run
upstream `impeccable init` and `impeccable document` first. Skip `init` for
narrow single-component edits.

## 2. Pick the Surface Mode First

Choose the mode from the surface being built, before touching code:

- **Persuade** (landing, marketing, pricing): bold POV, real imagery, clear CTA.
- **Operate** (apps, dashboards, admin tools): scanability, restraint, familiar patterns.
- **Read** (docs, articles, guides): comprehension first, `65-75ch` measure.
- **Experience** (portfolios, galleries, showcases): artifact leads, chrome recedes.

**Brief and scope rules:** Honor explicit user brand/style briefs over generic
anti-pattern warnings. Refinement preserves incumbent identity and copy;
redesign replaces `DESIGN.md` cleanly instead of polishing a discarded look.

## 3. Stack Router & Precedence

Compose the catalog in this order; when two skills overlap, the right column wins:

| Stage / Need | Route to | Precedence |
|---|---|---|
| Backend-only API, DB, infra, CLI | Stop - skip this skill | Never load UI skills for non-UI tasks |
| Capture style from a URL, image, or app | `vd:extract-taste` (when installed) | Run before picking tokens |
| Static HTML mockup, slide deck, email, repo banner | `vd:opendesign` | Static HTML only, not live app code |
| Full-stack FastAPI + React scaffold | `vd:fastreact` | Return here for UI steering and polish |
| Any HTML/CSS/DOM pattern (dialog, popover, table, anchor, scroll, form, dark mode) | `vd:modern-web-guidance` | **Mandatory first** before custom JS or libraries |
| React, Next.js, TanStack, Tailwind, shadcn/ui, Three.js build & tests | `vd:uiuxdesign` | Framework architecture and component mechanics |
| Steer (`bolder`, `quieter`, `distill`, `colorize`, `typeset`, `layout`, `clarify`, `adapt`, `harden`, `onboard`, `optimize`, `delight`, `overdrive`, `live`, `generate`) or review (`critique`, `audit`, `polish`) | Upstream `impeccable <verb> <target>` | Narrow targets (one section/component) beat whole-page prompts |
| Exact polish numbers (concentric radius, layered surface shadows, optical alignment, `0.96` press scale, icon cross-fade, theme-switch suppression) | `vd:better-ui` | **Wins over generic polish advice** - use exact numbers |
| Motion judgment (should it animate, easing, springs, popover origin, tooltips, drawers, clip-path, drag, reduced motion) | `vd:design-eng` | **Wins over `impeccable animate` defaults** - keyboard actions never animate |

## 4. Mandatory Finish Gate

Never declare UI work done until both mechanical and visual checks pass:

1. **Deterministic slop scan** on edited source files AND the running dev URL
   (JSX/TSX runs pattern rules only; a live URL adds rendered contrast and
   text-size rules):
   ```bash
   bash <this-skill-dir>/scripts/detect.sh src/
   bash <this-skill-dir>/scripts/detect.sh http://localhost:5173
   ```
   Exit `2` means findings - fix them or add a justified waiver
   (`npx -y impeccable@latest ignores add-value ...`), never ignore silently.
2. **Rendered visual verification** at desktop and mobile viewports via
   `npx -y impeccable@latest shot <url>` (or `<impeccable-skill-dir>/scripts/impeccable shot <url>`)
   or `vd:agent-browser` / `vd:web-e2e` (plus `vd:web-perf` when optimizing
   CWV). Batch fixes from one render look before taking the next screenshot.

## References

- `references/stack-composition.md` - Full 24-verb Impeccable reference, craft
  floor bans, conflict-resolution matrix, design hook setup, and CI SARIF gate.
