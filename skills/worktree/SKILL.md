---
name: worktree
description: "Create, inspect, and clean isolated git worktrees for parallel feature development. Standardizes worktrees under a top-level .worktrees/ dir, copies env templates but never a secret file (it prints the run-time secrets line instead), assigns each worktree a deterministic port block, trusts a mise config in the new worktree only when the source checkout already trusts the same one, and runs lifecycle hooks for DB seed/teardown. Use for feature isolation, parallel-agent workflows, worktree health audits, stale cleanup, port conflicts, and monorepo or submodule setups. Hands Laravel Herd projects to herd-worktree for site/env/database setup. Runtime-agnostic: works in Claude Code, Codex CLI, and plain shell."
license: MIT
argument-hint: "[feature-description] | [project] [feature] | status | list | ports | clean | repair | remove <name>"
metadata:
  author: vanducng
  version: "3.0.0"
---

# Worktree

Spin up an isolated git worktree so a new feature, bugfix, or parallel agent run lives on its own branch and its own filesystem path - without disturbing your main checkout. Each worktree arrives ready to run: env templates copied (never secrets), a private port block assigned, install commands detected. **By default the agent session moves into the new worktree** so subsequent work happens there - pass `--no-enter` to stay put. Pairs naturally with `vd:cook` and `vd:fix` (implement in the worktree) and `vd:ship` (land it).

## Standard location: `.worktrees/`

All worktrees live at **`<git-root>/.worktrees/<repo>-<feature>/`** - one rule for every repo type: standalone → `<repo>/.worktrees/`, monorepo → `<monorepo-root>/.worktrees/`, submodule → topmost superproject's `.worktrees/`.

`.worktrees/` is a **top-level sibling of the `.workbench/` artifact umbrella**, deliberately not nested under it (full checkouts would pollute artifact globs and bloat the umbrella). The script auto-appends `/.worktrees/` and `.env.worktree` to `.git/info/exclude` when not already ignored, so `git status` stays clean.

**Worktrees + the umbrella (artifacts survive worktree removal).** Artifact paths anchor to the **main** worktree, so work done from any linked worktree writes back to the *main* checkout's `.workbench/`. Under `paths.layout: feature-first`, each worktree's branch resolves its own feature (e.g. `feat/PROJ-3316-…` → `.workbench/features/proj-3316-…/`), so parallel worktrees on different tickets land in separate feature folders under the one shared main umbrella. A linked worktree has no local `.workbench/`.

**Hazard:** `git clean -fdx` in the main checkout can delete in-repo worktrees (single `-f` skips dirs containing `.git`, double `-ff` does not). Run `clean` afterward to tidy stale metadata.

**Overrides:** `--worktree-root <path>` flag → `WORKTREE_ROOT` env → `.worktrees` default. Older worktrees in sibling `worktrees/` or legacy `.work/worktrees/` dirs keep working (`list`/`status`/`remove`/`clean` find them via git); new ones land in `.worktrees/`.

**Task workspaces.** When a ticket runs from a vd:openrig-workspace task dir, pass `--worktree-root <task-dir> --name <repo>`. The worktree lands at `<task-dir>/<repo>/` (without `--name`: `<repo>-<feature>/`), and env copy, ports, and mise trust behave the same. Artifacts still anchor to the main checkout's `.workbench/`, and `list`/`remove` still find it through git.

**No nested worktrees.** Running `create` from *inside* a linked worktree resolves back to the main checkout (first entry of `git worktree list`) and lands the new worktree as a sibling at the main root, with a redirect warning. A repo with an old nested worktree: `status` flags it; `repair` (dry-run) → `repair --yes` runs `git worktree move` to the canonical root + `git worktree repair` to fix admin links (`--force` for a dirty worktree).

## Script path

Canonical: `node $HOME/skills/skills/worktree/scripts/worktree.cjs`. If the repo isn't at `$HOME/skills`, use the installed symlink `node $HOME/.claude/skills/worktree/scripts/worktree.cjs`. Pick one at the start of the session and stick with it - don't retry both paths every call.

## Repo-declared worktree task

Some repos ship their own worktree command, because their worktrees need a compose stack, ports or env setup that the generic `create` does not know about. `info` reports one as `repoWorktreeTask` when the repo root has a mise `worktree` task (a `[tasks.worktree]` table or a `mise-tasks/worktree` file task) or `scripts/dev/worktree.sh`. When it is present, use that command instead of `create`: read its usage (`usage` in the output, e.g. `mise tasks info worktree`) and run it. `create` stops with `REPO_WORKTREE_TASK` (exit 2) in that case. Pass `--skip-repo-task` only when the user wants a plain worktree anyway.

## Laravel Herd auto-handoff

Before creating a worktree, check whether the current/source repo is a Laravel app served by Herd. Treat it as Laravel when `artisan` exists and `composer.json` requires `laravel/framework`. Treat it as Herd-served only when the `herd` CLI is on PATH and `herd links` lists the repo/site path. An `APP_URL` ending in `.test` is not enough on its own: local proxies and DNS setups serve `.test` hosts without Herd.

If both are true, activate `vd:herd-worktree` and let it compose this skill - it owns the Herd link/secure, `APP_URL`, session/Sanctum, database isolation, Vite TLS/CORS, and teardown-hook layer. This skill still owns the generic worktree mechanics underneath it.

## Workflow

### Step 1 - Repo info

```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs info --json
```

Parse: `repoType`, `baseBranch`, `projects`, `worktreeRoot`, `worktreeRootSource`, `dirtyState`, `dirtyDetails`, `repoWorktreeTask`. A non-null `repoWorktreeTask` means the repo's own command creates worktrees (see above).

If the base branch must be fresh (release work, long-running repos), run `git fetch origin <base>` first - `create` warns when the local base is behind an already-fetched `origin/<base>`, but it cannot see commits that were never fetched.

### Step 1b - Scope check (open PRs)

Before creating, skim overlap with in-flight work so two agents don't edit the same files. **GitHub + `gh` only** - skip this block (continue to Step 2) when `command -v gh` fails or the remote is not GitHub:

```bash
remote_url=$(git remote get-url origin 2>/dev/null || true)
if ! command -v gh >/dev/null || ! printf '%s' "$remote_url" | grep -qiE 'github\.com|github\.'; then
  echo SKIP_SCOPE_CHECK
else
  gh pr list --state open --limit 20
  # For any PR that might touch the same area:
  # gh pr diff <n> --name-only
fi
```

Also check the main checkout (and any listed worktrees via `list`) for uncommitted work on related paths. On clear overlap, **stop and ask** instead of proceeding - do not silently share a branch or overwrite another agent's files.

### Step 2 - Decide branch name

**Follow repository conventions and explicit branch names first.** For a new ticket-driven branch with no naming convention, confirm the issue key and use it before generic slug/prefix logic:
- Jira URL `https://<your-org>.atlassian.net/browse/PROJ-3267` → branch `PROJ-3267`
- Text `fix PROJ-3267 transfer phones` → branch `PROJ-3267`
- Bare key `PROJ-3267` → branch `PROJ-3267`

Run the create command with `--no-prefix` for ticket branches:

```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs create "PROJ-3267" --no-prefix
```

**Use `--no-prefix` (skip Step 3) when the caller supplies an exact branch name** - uppercase letters, an issue-tracker key, or slashes used as a convention:
- `ABC-1377-cleanup-docs` → `--no-prefix` → branch `ABC-1377-cleanup-docs`
- `user/feat/604-startup-option` → `--no-prefix` → branch `user/feat/604-startup-option`

**Attaching to an existing branch:** pass the existing branch name (usually with `--no-prefix`). If the branch exists locally or on origin, `create` attaches the worktree to it instead of creating a new branch - no need to drop to raw `git worktree add`.

**If a ticket is discovered later**, confirm that it belongs to this work. Preserve explicitly named or published branches. Only rename a generic unpublished branch when required by the naming convention, before its first push. Keep the confirmed key in the PR title regardless of the branch name; see `vd:git`'s canonical PR rules.

**Otherwise detect prefix from the description:**

| Keywords | Prefix |
|---|---|
| fix, bug, error, issue | `fix` |
| refactor, restructure, rewrite | `refactor` |
| docs, documentation, readme | `docs` |
| test, spec, coverage | `test` |
| chore, cleanup, deps | `chore` |
| perf, performance, optimize | `perf` |
| anything else | `feat` |

### Step 3 - Slugify

Skip if `--no-prefix`. Otherwise: kebab-case, max 50 chars - `"add authentication system"` → `add-auth`, `"fix login bug"` → `login-bug`.

### Step 4 - Monorepo selection

If `repoType === "monorepo"` and the project wasn't passed in, ask the user which one (AskUserQuestion in Claude Code; prose question in Codex / plain shell) - offer the `projects` entries from the `info` output as the options.

### Step 5 - Execute

**Standalone:**
```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs create "<SLUG>" --prefix <TYPE>
```

**Monorepo:**
```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs create "<PROJECT>" "<SLUG>" --prefix <TYPE>
```

The script parses arguments once, left to right, before any subcommand runs. It refuses (exit 2, usage on stderr, no git call, no file written, nothing removed) an unknown `-` argument, a name starting with `-`, and a value flag (`--prefix`, `--env`, `--worktree-root`, `--name`, `--base`, `--post-create-hook`) whose value is missing or starts with `-`. A mistyped flag such as `create --help` or `remove --base --help x` therefore never creates or removes a worktree or copies env files.

After every successful non-dry-run create that returns `worktreePath`, if `REX_SESSION` and `REX_BLOCK` are both set (the shell is inside a Rex pane), name the current pane with `rex block rename -s "$REX_SESSION" "$REX_BLOCK" "<project> <intent>"`. Use the repository or selected monorepo project and a short label from the original feature description or ticket. The rex skill (Pi: `/skill:rex`) covers targeting and `rex whoami --json`. Outside Rex, skip the rename. A rename failure is reported and does not invalidate the created worktree.

`create` does the session-setup work automatically:

1. Copies no secret file. A secret file is a real `.env*` (anything but a `.example`, `.sample`, `.template`, `.tpl` or `.dist` template), anything under `.secrets/`, or a `*.key`, `*.pem`, `*.p12` or `*.pfx` file. The auto-scan, `--env` and `.worktreeinclude` all skip them. `create` lists the untracked ones it left behind (nested included, up to 3 levels) by relative path, ahead of the next steps in its text summary and as `secretFilesNotCopied` in `--json` (names only; a value is never printed), with the line to read them at run time instead, also as `secretsHint`: `op-sa --sa <org>-rig run --env-file=<template> -- <cmd>` (the template is the repo's `.env*.example` when it has one).
2. Copies `.env*.example` templates to their env name (`.env.example` becomes `.env`), reported in `envFilesCopied`. Disable with `--no-copy-env`.
3. Copies `.worktreeinclude` entries (see below).
4. Assigns a deterministic 10-port block and writes `.env.worktree`.
5. Verifies the checkout landed on the requested branch (auto-rescues via `git switch` if git silently attached elsewhere) and warns when the base branch is behind its fetched remote.
6. If a mise config is present (`mise.toml`, `.mise.toml`, `.config/mise.toml`, `mise/config.toml`, `.mise/config.toml`) at the worktree root or one directory down, carries the source checkout's trust over (mise trusts by path, so a new worktree starts untrusted). It runs `mise trust` on the new path only when `mise trust --show` reports the source config as trusted and every mise path and submodule in that directory, at any depth, is the same in the source; a symlink or a custom config file name is never trusted. Scripts and files that a trusted config calls (`_.source`, `_.file`, hooks) are not compared, so a branch can change what they do. When every config is trusted, `mise.ran` is `true` and `mise install -y` is returned in `suggestedInstalls` so it runs in the background like other package managers. Otherwise (never trusted, different on this branch, no `mise` binary) `mise.ran` is `false`, `mise.trusted` lists the configs that were trusted, and the exact `mise trust '<path>'` commands for the rest are printed in `warnings` and `mise.trustCommands`.
7. Detects lockfiles and returns `suggestedInstalls`. When a root compose file bind-mounts the repo (`- .:/app`), the repo runs its tools in containers, so host lockfile installs are left out (`containerTooling: true`); use the repo's own setup instead.

**Flags:**

| Flag | Purpose |
|---|---|
| `--prefix <type>` | Branch type: `feat\|fix\|refactor\|docs\|test\|chore\|perf` |
| `--base <branch>` | Override auto-detected base; a local branch or a fetched remote one such as `origin/main` (default: `dev → develop → origin/HEAD → main → master`; `origin/HEAD` is the remote's default branch, set it with `git remote set-head origin --auto`) |
| `--no-prefix` | Preserve original case + slashes (Jira keys, `user/type/feature`); attaches if branch exists |
| `--skip-repo-task` | Create a plain worktree even though the repo declares its own worktree task |
| `--no-copy-env` | Skip copying the `.env*.example` templates |
| `--no-enter` | Stay in the current dir; don't switch the session into the new worktree (default: enter). Also via `WORKTREE_NO_ENTER=1` |
| `--checkout-submodules` | Run `git submodule update --init --checkout --recursive` after create |
| `--post-create-hook <x>` | Explicit hook script path or shell command (overrides auto-detect) |
| `--no-post-create-hook` | Disable hook auto-detection |
| `--no-pre-remove-hook` | Skip `.worktree/hooks/pre-remove` teardown on remove |
| `--worktree-root <path>` | Override default `.worktrees/` location |
| `--name <dir>` | Worktree directory name instead of `<repo>-<feature>`; one segment of letters, digits, `.`, `-`, `_`. Two worktrees with the same name in different roots must be removed by path or branch |
| `--json` | Machine-readable output |
| `--dry-run` | Preview without touching disk (includes `portBase`) |
| `--env <files>` | Comma-separated root-level env templates to copy (legacy; a secret file is never copied) |

Exit codes and the remaining env overrides are printed by `worktree.cjs --help`; `WORKTREE_AGENT_CMD` overrides the "Next steps" CLI hint for runtimes the script can't auto-detect.

### Step 6 - Install deps

Mise configs are already trusted when create reports `mise.ran: true`; the tool install still arrives via `suggestedInstalls` (`mise install -y`). When it reports `mise.trustCommands`, show them to the user and do not run them: a trusted config can run code, so a person reads it first. Run `mise install -y` only after they have. Run the `suggestedInstalls` from the create output in the new worktree (background bash, don't block):

```json
"suggestedInstalls": [
  { "dir": ".", "command": "pnpm install" },
  { "dir": "backend", "command": "uv sync" }
]
```

Each entry runs in `<worktreePath>/<dir>`. This replaces guessing from lockfiles by hand. Repos that need more than installs should check in a post-create hook (below).

### Step 7 - Enter the worktree (default)

Unless `--no-enter` was passed, **move the working session into the new worktree** as soon as `create` returns, so all subsequent edits, commands, and git ops land there. The script can't switch a parent session itself - it reports *how* in the `sessionSwitch` block of the create output (`{ enter, path, runtime, action }`); the agent performs the switch per its runtime:

- **Claude Code** - call the `EnterWorktree` tool with the worktree path:
  ```javascript
  EnterWorktree({ path: "<worktreePath>" })   // switches cwd in-session, no restart
  ```
  Later, leave with `ExitWorktree({ action: "keep" })` (keeps the branch + files) or `{ action: "remove" }` (deletes both). This acceptance of a `.worktrees/`-rooted path (instead of `.claude/worktrees/`) applies only to the **first** `EnterWorktree` call from the session's original launch directory, because the path is already registered in `git worktree list`.

  **Do not call `EnterWorktree` a second time for the same worktree.** If the session appears to have drifted back to the original checkout (long idle gap, context compaction, a fresh sub-turn), that is a cwd-tracking artifact, not a reason to re-enter - a second `EnterWorktree({ path })` while already inside a worktree is restricted to paths under `.claude/worktrees/` and will fail on a `vd:worktree`-created path with `Cannot enter worktree: <repo>/.claude/worktrees does not exist`. Recover by prefixing the next command with `cd "<worktreePath>" && ...` instead of retrying the tool call.
- **Codex** - there is **no in-session cwd switch**. Either relaunch rooted at the worktree (`codex --cd "<worktreePath>"`) or run subsequent commands from it. The `sessionSwitch.action` field gives the exact `codex --cd` command.
- **Plain shell / unknown** - `cd "<worktreePath>"`.

Installs (Step 6) run with explicit `<worktreePath>/<dir>` paths, so entering before or after them is equivalent - kick the installs off in the background and enter immediately. Skip entering when the user said "stay" / "don't switch", you're scripting multiple creates in a loop, or you must keep operating in the main checkout (`--no-enter` / `WORKTREE_NO_ENTER=1`; `sessionSwitch` then reports `enter: false`).

**After entering, keep Bash commands single-purpose.** Once inside a worktree, the harness's isolation guard rejects any command it cannot statically verify stays inside the worktree path - heredocs, `for`/`until` loops, multi-step `&&`/`;` chains, and `Monitor`/watch loops all trip it with "too complex to verify that it stays in bounds." Run one simple command per invocation; for anything more complex, write the script to a temp file and execute that file instead of inlining it.

## Per-worktree isolation kit

### `.env.worktree` - identity + ports

Every worktree gets a generated `.env.worktree` (excluded from git):

```bash
WORKTREE_NAME=app-login-fix        # directory name
WORKTREE_BRANCH=fix/login-fix
WORKTREE_ID=app_login_fix          # safe for Postgres/MySQL db names
WORKTREE_PORT_BASE=23450           # block of 10: 23450-23459
PORT=23450
COMPOSE_PROJECT_NAME=app-login-fix # docker compose isolation for free
```

Port blocks are a deterministic hash of the worktree name into 20000-39990, collision-checked against sibling worktrees - stable across recreations, no registry. Main checkout keeps default ports (3000/8000/5173); only worktrees get offsets.

**Using the ports:**

```bash
set -a; . ./.env.worktree; set +a        # shell / hooks
npm run dev -- --port $PORT               # vite needs explicit --port
PORT=$PORT uvicorn app:app --port $PORT   # or pass through directly
# direnv users: add `dotenv .env.worktree` to .envrc
```

Audit all assignments / debug a port conflict:

```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs ports --json
```

### `.worktreeinclude` - copy manifest

Same convention Claude Code's native worktrees use: one repo-relative path per line (file or directory, literal paths, `#` comments) copied into each new worktree, for local-only files such as editor or agent settings:

```
.claude/settings.local.json
.vscode/launch.json
```

Unsafe entries (absolute, `..`, globs) are skipped with a warning. A secret entry, or a secret file inside an included directory, is skipped and listed in `secretFilesNotCopied`.

### Hooks - DB seeding and teardown

Check `.worktree/hooks/post-create` (executable) into the repo for setup beyond installs; `.worktree/hooks/pre-remove` for teardown. Both run inside the worktree with `WORKTREE_NAME`, `WORKTREE_BRANCH`, `WORKTREE_ID`, `WORKTREE_PORT_BASE`, `PORT`, `COMPOSE_PROJECT_NAME`, `WORKTREE_PATH`, `WORKTREE_SOURCE` (main checkout path) exported. `scripts/setup-worktree` is also auto-detected for post-create.

**Postgres per-worktree DB** (template DB gives sub-second clones):

```bash
#!/usr/bin/env bash
# .worktree/hooks/post-create
set -euo pipefail
createdb "$WORKTREE_ID" -T app_template 2>/dev/null || createdb "$WORKTREE_ID"
DATABASE_URL="postgres://localhost/$WORKTREE_ID" alembic upgrade head
echo "DATABASE_URL=postgres://localhost/$WORKTREE_ID" >> .env.worktree
```

```bash
#!/usr/bin/env bash
# .worktree/hooks/pre-remove - failure warns, never blocks removal
dropdb "$WORKTREE_ID" 2>/dev/null || true
docker compose -p "$COMPOSE_PROJECT_NAME" down -v 2>/dev/null || true
```

**Docker compose:** `COMPOSE_PROJECT_NAME` already isolates containers/volumes/networks per worktree - `docker compose up` in two worktrees won't collide (map host ports from the block: `"${PORT}:3000"`).

**SQLite:** db files are not auto-copied - add them to `.worktreeinclude`, or copy from `$WORKTREE_SOURCE` in the post-create hook (`cp "$WORKTREE_SOURCE/db.sqlite" ./db.sqlite`).

## Commands

| Command | Usage | Purpose |
|---|---|---|
| `create` | `create [project] <feature>` | Create worktree + branch + env + ports |
| `remove` | `remove <name-or-path>` | Remove **one** worktree: backup env → pre-remove hook → remove + delete branch |
| `clean` | `clean [--merged\|--stale] [--force] [--yes]` | Sweep **all** dead worktrees + prune metadata to free disk |
| `repair` | `repair [--yes] [--force]` | Relocate nested worktrees to the main root + fix admin links |
| `info` | `info` | Repo type, base branch, projects, worktree location |
| `list` | `list` | All existing worktrees (normalized paths) |
| `status` | `status` | Health audit + divergence + disk usage; flags merged/prunable, **nested worktrees**, + reclaimable total |
| `ports` | `ports` | Port block assignment per worktree |

**`remove` vs `clean`:** `remove` takes a name and removes that one; it deletes the local branch when `git branch -d` accepts it (Git may accept a branch merged to its upstream even when it is not merged to the base). If `remove` reports `branchKept`, leave it unless the user explicitly asked to discard it too, then `git branch -D <branch>`. `clean` takes no target - it finds every linked worktree whose branch is merged into its base or gone from the remote, including checkouts outside `.worktrees/` (task-workspace dirs, sibling paths, scratch dirs). It shows disk sizes (dry-run by default) and removes them on `--yes`; it also prunes stale git metadata. Group the dry-run into those locations. A yes for `.worktrees/` is not a yes for the other groups: do not pass repo-wide `--yes` while a candidate sits outside `.worktrees/` unless that path was named, and use `remove <path>` for the named ones. Both rescue untracked `.env*` files to `<trees-root>/.env-backups/<name>/` before deletion. The dirty skip is tracked changes only (`git diff` and `git diff --cached`). Other untracked files do not skip, and `git worktree remove --force` deletes them. Before `--yes` or `remove`, run `git status --porcelain` and skip a candidate with `??` lines that are not `.env*`. Human approval phrases map to: `clean merged` → `clean --merged --yes`; `clean all` → `clean --yes` (merged + stale; dirty worktrees stay skipped). Always run the matching command without `--yes` first, and never add `--force` unless the user explicitly approves a named dirty worktree.

**Targeted teardown of one named worktree** (when the user points at a specific path `clean` skips because the branch is still active, pushed, or unmerged):

1. Check for live users first. A `ps` line that contains the path is not enough: one shell command can name many worktrees. Count it only when that process's cwd is the worktree. If the cwd or `lsof +D` finds a user, skip that worktree and ask the user to close the agent - never kill automatically:
   ```bash
   WT=<worktree-path>
   ps -axo pid=,command= | rg -F "$WT" || true
   lsof -a -p <pid> -d cwd -Fn    # cwd must be $WT or inside it
   lsof -nP +D "$WT" 2>/dev/null | head -50
   ```
2. After a merge helper such as `gh pr merge --delete-branch`, re-check the linked worktree's current branch before `remove` - the helper may leave it on the base branch. If it is on a branch you must keep (`main`, `staging`, `dev`), detach first so `remove` skips branch deletion: `git -C <worktree-path> switch --detach`.
3. **A worktree left on the base branch blocks the main checkout** (one checkout per branch): the *next* `gh pr merge --delete-branch` fails its post-merge checkout with `fatal: '<branch>' is already used by worktree at <path>`, and `--delete-branch` reports `cannot delete branch '<b>' used by worktree`. The merge itself still landed - confirm with `gh pr view <n> --json state,mergeCommit` before re-running anything. Free the branch: `git worktree list` → `git -C <worktree-path> switch <its-own-branch>` (or `switch --detach`).
4. If the worktree ran Docker Compose, stop its resources before deleting the checkout. Do not trust `.env.worktree` alone - Compose launched from a subdirectory uses that directory name as the project. Match containers by their Compose working-dir label, then `down -v` for that project from the compose directory (or `-f <compose-file>`). `down -v` removes named/anonymous volumes, not bind-mounted local paths; delete bind-mount data only when the user names it:
   ```bash
   docker ps -a --format '{{.Names}}\t{{.Label "com.docker.compose.project"}}\t{{.Label "com.docker.compose.project.working_dir"}}' | rg -F "$WT"
   docker compose -p <project> down -v --remove-orphans
   ```
5. Remove and verify no checkout, Compose containers, or named volumes remain:
   ```bash
   node $HOME/skills/skills/worktree/scripts/worktree.cjs remove "$WT"
   test ! -e "$WT" && echo removed
   git worktree list --porcelain
   docker volume ls --filter "label=com.docker.compose.project=<project>" --format '{{.Name}}'
   ```
6. If `remove` deleted a pushed branch that should keep a local ref, recreate it from the remote: `git branch --track <branch> origin/<branch>`.

```bash
node $HOME/skills/skills/worktree/scripts/worktree.cjs clean           # reclaimable overview (read-only)
node $HOME/skills/skills/worktree/scripts/worktree.cjs clean --yes     # actually free the disk
```
