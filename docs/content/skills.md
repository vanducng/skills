---
title: "Skills"
---

The catalog contains 90 skills under `skills/`. Each one starts with `SKILL.md`; any scripts, references, and assets stay in that directory. Claude Code, Codex, and Pi all install from this catalog.

Count source: `find skills -mindepth 1 -maxdepth 1 -type d`. Validation: `scripts/validate.sh`.

Use `vd:guide` when several skills fit. The full delivery path is on [Getting started](/getting-started/#from-ask-to-ship).

## Core delivery flow

| Stage | Skills |
| --- | --- |
| Route | `vd:guide` |
| Define | `vd:interview` (`--grill`, `--wayfinder`) |
| Discover | `vd:scout`, `vd:graphify`, `vd:research` |
| Decide | `vd:brainstorm` |
| Prototype | `vd:prototype` (design-first, before a spec) |
| Plan | `vd:plan` (`--audit`), `vd:scenario` |
| Execute | `vd:cook`, `vd:fix`, `vd:debug`, `vd:codex-workflow` |
| Review and ship | `vd:code-review` (`--refactor`), `vd:miucr`, `vd:simplify` (`--aggressive`), `vd:security`, `vd:ship`, `vd:git` |
| Iterate | `vd:optimize-loop` |

`vd:interview` confirms the outcome and constraints. `--grill` tests an existing plan or idea. `--wayfinder` maps decisions that will take more than one session. After the outcome is clear, use `vd:brainstorm` to choose an approach. For a new app or product before any spec, use `vd:prototype` to lock screens and infer the build plan from those designs. Use `vd:plan --audit` for an independent plan check; `--deep` runs it automatically.

## Interview and decision

| Skill | Question |
| --- | --- |
| `vd:interview` | What do you actually want? |
| `vd:interview --grill` | Are these decisions the right ones? |
| `vd:interview --wayfinder` | What must be decided, in what order, across sessions? |
| `vd:brainstorm` | How should I approach this (3+ options)? |
| `vd:prototype` | Design first, then a plan from the screens? |
| `vd:research` | Which known option should I pick? |
| `vd:scenario` | What could break? |

## Review lenses

| Skill | Question |
| --- | --- |
| `vd:code-review` | Ready to land? (verdict file; posts on a PR with `--post`) |
| `vd:code-review --refactor` | Does this fit the codebase, or is it slop? (local) |
| `vd:simplify` | Can this read easier with behavior frozen? |
| `vd:simplify --aggressive` | What shape should this have had from day one? |
| `vd:security` | What can an attacker do? (evidence-gated: confirmed / needs_validation) |
| `vd:plan --audit` | Does this plan hold up against the codebase? |
| `vd:miucr` | Deterministic owned reviewer CLI (`miu-cr`) |

## Browser and web

Start with a local browser:

| Rung | Skill |
| --- | --- |
| Signed-in Aside browser | `vd:aside-browser` |
| Logged-in browsing with tab borrow + human help | `vd:browser-skill` |
| Persistent local Chrome / CDP | `vd:agent-browser`, `vd:browser-profile` |
| Vendor-free raw-CDP traces | `vd:browser-trace` |
| Logged-in end-to-end | `vd:web-e2e` |
| Performance | `vd:web-perf` |

## Design and media

| Area | Skills |
| --- | --- |
| Web and frontend | `vd:uiuxdesign`, `vd:better-ui`, `vd:design-eng`, `vd:opendesign`, `vd:fastreact` |
| Design-first new product | `vd:prototype` |
| Interface and storage design | `vd:apidesign`, `vd:dbdesign` |
| Media, files, and social | `vd:omnimedia`, `vd:video`, `vd:asciinema`, `vd:marketing-design`, `vd:copywriting`, `vd:unslop`, `vd:show-off`, `vd:file-browser`, `vd:twitter`, `vd:devlog` |

## Docs and diagrams

| Need | Skill |
| --- | --- |
| Canonical internal docs and ADRs; public site via `site` | `vd:docs` |
| Cheap in-chat visual for the current topic | `vd:show-me` |
| ASCII sketch | `vd:text-diagram` |
| Polished, accessible HTML/SVG | `vd:diagram-design` |

## Languages and migration

| Skill | Covers |
| --- | --- |
| `vd:golang` | Idiomatic Go; topic notes under `skills/golang/references/` |
| `vd:gostack` | Sam Berthe's Go libraries (`lo`, `oops`, `do`, `mo`, `slog`, `hot`, `ro`) |
| `vd:cli-ts` | Production TypeScript CLI architecture and packaging |

## Infra and ops

| Skill | Covers |
| --- | --- |
| `vd:devops` | Docker, Kubernetes, Terraform/OpenTofu, cloud platforms, GitHub Actions, GitOps; deploy-verify checks for image/rollout/CI |
| `vd:aws` | Official AWS CLI, identity-first scoping, incident tracing |
| `vd:cnpg` | CloudNativePG operations |
| `vd:astro-airflow` | Remote Astro / Airflow inspection (`af`, deployment logs) |
| `vd:dag-factory` | YAML DAG authoring (map vs list dialect) |
| `vd:managing-astro-local-env` | Local `astro dev` lifecycle |
| `vd:delegating-to-otto` | Headless `astro otto` |

## Product CLIs

These skills document CLIs owned alongside this catalog:

| Skill | Product |
| --- | --- |
| `vd:miucr` | `miu-cr` deterministic reviewer |
| `vd:miudb` | `miudb` |
| `vd:vd-cli` | `vd` catalog/install CLI |

## Personal ops

Utilities for recurring work:

`vd:superwhisper`, `vd:gog`, `vd:jira`, `vd:custom-mcp-connector`, `vd:kaneo`, `vd:issue-invoice`, `vd:computer-clean`, `vd:mac-resource-triage`, `vd:worktree`, `vd:herd-worktree`, `vd:herdr`, `vd:openrig-workspace`, `vd:gopass`, `vd:onepassword`, `vd:obsidian-vault`, `vd:para`, `vd:journal`, `vd:workbench`, `vd:braze`, `vd:smartsheet`, `vd:voice-agent`, `vd:structured`, `vd:alter`, `vd:jump-desktop`

`vd:openrig-workspace` also handles projects workspace sync across macOS and Linux hosts. It discovers the fleet registry and checks each host's Git credentials, background scheduler, disk access, branch divergence, and owned record sync before reporting fleet health. A `new-project.cjs` script scaffolds a project in one step (its files, its `workspace.yaml` entry and the resources check). It also owns each project's `resources.yaml` and the org `contacts.yaml`: collect read-only, show a diff with evidence, and write only on the user's yes. For each org's knowledge tree it also covers the watch rig: set one up (sources, watch host, tree, render, launch), enable its parked consolidation seat, and, once the audit job exists, run the weekly audit. A short reference says where the tree's rules live. For work that spans sessions it can keep a per-initiative tracking board: one tailnet-served HTML page per initiative, rendered from a JSON file, with missions, slices, decisions and their reasons, and open asks. The page is built for a phone first: it opens on what needs the operator, filters and searches, follows dark mode, takes notes by touch, and carries its diagrams drawn at render time so it needs no network. A team rig can also run a slice as an arena: `rig-arena.cjs` clones the rig's own build and review seats into extra writers and a judge, several writers build the same slice, and one grafted result ships.

`vd:workbench` says where a unit of work keeps its records (`SPEC.md`, `PROGRESS.md`, `PROOF.md`, `reports/`): the slice folder inside an OpenRig rig, `.workbench/<id>/` anywhere else.

## Skill lifecycle

| Skill | Owns |
| --- | --- |
| `vd:create-skill` | Write or fix a skill evals first: a no-skill baseline, a blind before/after rerun, one outcome row per use |
| `vd:skill-management` | Scaffold, vendor, validate, release (`--create` delegates authoring) |
| `vd:skill-evolve` | Improve skills that already exist |
| `vd:skill-audit` | Which skills actually get used |
| `vd:rule-miner` | Distil repeated corrections into `CLAUDE.md` rules |
| `vd:agent-readiness` | Score a repo against a 30-signal rubric and remediate |

## Choosing the right skill

Use `vd:guide` when the next step is unclear. Use `vd:interview` for an underspecified request, `--grill` to test an existing idea, and `--wayfinder` to map decisions across sessions. Use `vd:scout` to map the repository and `vd:debug` to trace a failure. Once the outcome is clear, use `vd:brainstorm`, then `vd:plan` and `vd:cook` as needed. Use `vd:prototype` when the next step is a design-first prototype instead of a spec. `vd:git` handles one commit, push, PR, or merge; exit 8 from `gh pr checks` means checks are pending. Use `vd:ship` when tested work is ready for a remote branch and PR.

For reviews, `vd:code-review` writes a two-axis verdict file bound to the diff and posts PR findings only with `--post`; `vd:code-review --refactor` stays local. `vd:simplify` reduces complexity without changing behavior. `--aggressive` may remove compatibility paths after proving they are dead. Use `vd:miucr` when the review must be reproducible.

Use `vd:docs` for internal project docs and ADRs. Its `site` subcommand manages a public documentation site.

Use `vd:show-me` for a quick in-chat visual. Use `vd:diagram-design` for accessible HTML/SVG and `vd:text-diagram` for ASCII. Use `vd:prototype` to replace a spec with a design-first prototype. Use `vd:uiuxdesign` to design or build a product UI, `vd:better-ui` for exact polish values (concentric radius, surface shadows, press scale, icon motion), and `vd:design-eng` to decide whether motion should exist and how easing, popovers, and drags behave. Use `vd:asciinema` to record a scripted CLI or TUI demo on sample data, check every scene from the cast, and publish a README GIF linked to asciinema.org.

Use `vd:superwhisper` to search local dictation history, prepare standups, and diagnose recognition errors. Use `vd:alter` to audit Alter's macOS global hotkeys and change them without reading meeting data. Use `vd:jump-desktop` to check Jump Desktop Connect remote access, manage `.jump` viewer entries, and drive hosts through the `jump-cli` MCP server. Use `vd:braze` for Braze CLI reads and explicit opt-in changes. Use `vd:smartsheet` for bounded sheet reads and authorized row updates. Use `vd:voice-agent` to operate Retell through `vac`. Use `vd:structured` to read Structured days and the inbox, show a plan as a text timeline, and make authorized task and subtask changes through the `structured` CLI. Use `vd:gopass` for the local GPG password store and `vd:onepassword` for 1Password CLI (`op` / `op://` references). Use `vd:obsidian-vault` to capture ideas into the personal Obsidian PARA vault, and `vd:para` for the PARA method itself: classify by actionability, plan and run a reorganization, run the weekly and monthly reviews, or design an agent knowledge base on PARA.

`vd:kaneo` manages Kaneo tickets through REST or MCP; instance values live in `$HOME/.config/vd/kaneo-rules/`. `vd:jira` uses the `vanducng/jira-cli` fork for inline local-image comments. `vd:custom-mcp-connector` files the ITOps request that adds a remote MCP to the team Claude Desktop app. Instance values live in `$HOME/.config/vd/mcp-connector.md`. Inside Rex, `vd:worktree` names the current pane with `rex block rename` after creating a worktree. It also trusts mise configs so `cd` works, while `mise install` stays in `suggestedInstalls`. When a repo declares its own worktree task (a mise `worktree` task or `scripts/dev/worktree.sh`), `vd:worktree` hands off to it instead of creating the worktree itself. `vd:computer-clean` checks Git worktree storage and stale `node_modules`/`.venv` dirs in idle repos. `vd:mac-resource-triage` handles a slow or overloaded Mac (load, memory pressure, idle agent sessions and containers, slow zsh startup); `vd:computer-clean` stays the disk-space skill.

A lingering `.ck.json` without `.vd.json` is a rename (`mv .ck.json .vd.json`), not a skill.
