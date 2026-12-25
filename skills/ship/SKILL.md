---
name: ship
description: "Ship a feature branch end-to-end: merge target → test → review → version/changelog → commit → push → PR with before/after evidence for UI → drive CI green and hand off the PR. Use after `vd:cook` when the branch is implemented and tested, ready to land on main/master (official), staging/uat (staging), or dev/beta (beta). Merge is opt-in - a bare ship stops at a green PR; it merges only with --auto or --merge. Stops on test failures, critical review issues, or major version bumps."
license: MIT
argument-hint: "[official|staging|beta] [--auto] [--merge] [--release] [--skip-tests] [--skip-review] [--skip-pr-comments] [--skip-screenshots] [--skip-journal] [--skip-docs] [--dry-run]"
metadata:
  author: vanducng
  version: "1.10.0"
---

# Ship

Ship **prepares** a branch to land: merge target, test, review, version, PR, then drives CI to green and clears review comments - and by default **hands the PR back to you unmerged**. It does not implement features or redesign on the fly; failures kick back to `vd:cook`.

Repository deployment policy and an explicitly named source/target branch take precedence over mode inference and branch renaming. Promoting one fix is not a release cadence: inspect its target diff before selecting the PR head; never substitute an aggregate release branch just because it already contains the fix.

## Arguments

| Flag | Effect |
|------|--------|
| `official` | Target default branch (main/master). Full pipeline incl. docs + journal |
| `staging` | Target staging/uat/release branch. Skip journal + docs |
| `beta` | Target dev/development/beta branch. Skip docs update |
| `--release` | Cut a GitHub release at the end. Tag style follows mode (stable for official, rc/beta prerelease otherwise). Auto-release tool detected (`goreleaser`, `release-please`, `semantic-release`, `changesets`) → Step 14 skips the manual tag and lets CI cut it |
| `--auto` | Fully autonomous - answer every prompt with the recommended default, watch CI, then queue an auto-merge on green (implies merge). Still stops on critical review issues, secret leaks, test failures, merge conflicts, **and red CI** |
| `--merge` | Merge once all gates pass (green CI + 0 unresolved comments), without full `--auto` autonomy. Use to land a branch you're shepherding interactively. Without `--auto` or `--merge`, ship never merges. |
| (none) | Auto-detect mode from branch name (`feature/*` → official, `release/*` / `uat/*` → staging, `dev/*` → beta). **Does not merge** - stops at a green PR (Hard rule 0) |
| `--skip-tests` | Skip test step (use only when tests already passed in this session) |
| `--skip-review` | Skip pre-landing review (local AI review only - does NOT skip PR-comment handling) |
| `--skip-pr-comments` | Skip Step 13 and Step 15b PR-comment gates. Use only when explicitly requested; default ship always fetches PR feedback before merge. |
| `--skip-screenshots` | Skip Step 12b before/after evidence (PR embed + ticket comment). Default ship still expects a pair for user-visible UI when capture is cheap. |
| `--skip-journal` | Skip journal entry |
| `--skip-docs` | Skip docs update |
| `--dry-run` | Print what would happen at each step, change nothing |

## Hard rules

> **Runtime note.** `AskUserQuestion` and the named subagents (`tester`, `code-reviewer`, `journal-writer`, `docs-manager`) are Claude Code mechanics - on Codex or any runtime without them, ask the same question in plain text and run that step's work inline (sequentially) instead of delegating. Applies throughout this skill and `references/ship-workflow.md`.

0. **Merge is opt-in - a bare ship never merges.** A plain `vd:ship` / "ship to main as pr" **stops after the PR is green and comments are clear**; it does **not** merge. Merge only when `--auto` is set, `--merge` is set, or the user explicitly says "merge" / "land it" / "merge anyway" in *this* request. "Ship to main as a PR" is a request to *open and green* the PR, not to merge it. "hotfix" and Jira hotfix labels are ticket fields, not merge or prod-deploy authorization. Never `gh pr merge --admin` unless the user says "admin merge" or "bypass review". Do not treat CI-green + zero comments as license to merge - that gate makes merge *safe*, not *requested*.

1. **Never commit or push feature work directly to a deployment branch.** Resolve mode and target first. Recover onto a feature branch when on the resolved target, or when shipping changes from `main` / `master` / `dev` / `staging` / `uat` / a repository-defined deployment branch even if the destination differs. An explicitly authorized aggregate release may retain its clean source branch, but must not collect uncommitted work:
   - **`--auto`:** auto-create `feat/<slug>` from current HEAD silently, move pending changes there, continue the pipeline. No prompt (slug inference in Step 1). The resulting branch still goes through review/PR/CI like any other.
   - **Interactive:** prompt the user with three choices - *create feature branch* (recommended), *direct push to target* (skips review/PR/CI; requires explicit confirm), *abort*.
   - **Never** do a direct push to the target branch in `--auto`. Direct push is interactive-only and requires the user to pick it themselves.
2. **Never force push.** Plain `git push` only. If rejected → `git pull --rebase`, retry once, then stop.
3. **Never skip failing tests.** A red test stops the pipeline. Fix it (kick back to `vd:cook`) or pass `--skip-tests` deliberately.
4. **Never bypass critical review issues silently.** Each critical finding gets an `AskUserQuestion`: fix now / acknowledge / false-positive.
4b. **Never silently ignore PR feedback - always reply inline, valid or not.** Fetch review threads, `CHANGES_REQUESTED` reviews, substantive `COMMENTED` reviews from humans/bots, and top-level PR comments. Triage each item for validity/actionability before changing code, validating every suggestion against codebase contracts, types, config schemas, tests, and local rules. Then **every** finding-bearing comment gets an inline reply before its thread is resolved - no exceptions, including bot comments and ones you disagree with:
   - **Valid** → apply the best root-cause fix (not necessarily the literal suggestion), reply inline **naming the exact fix commit SHA** (e.g. "Fixed in `a1b2c3d`.") and what changed. Re-run Step 4 verification after the fix.
   - **Invalid / false-positive / won't-fix** → reply inline with the concrete rationale (why it's wrong, or why it's out of scope + where it's tracked). Do not resolve with an empty/one-word reply.
   - **Deferred / out-of-scope** (valid but intentionally not in this PR) → reply inline saying so and link the follow-up (ticket/PR/issue), then resolve.
   Resolve each thread only after its inline reply exists; repair any already-resolved thread that lacks one.
5. **Auto-decide everything else.** Patch-version bumps, changelog content, commit message, PR body - infer from diff and commits. Do not pause to ask.
6. **Skip silently when a step doesn't apply.** No version file → skip version bump. No CHANGELOG → skip changelog. No test runner detected → ask once, then skip.
7. **No secrets in commits.** Scan staged diff for API keys / tokens / passwords before commit. If found: stop, warn, suggest `.gitignore`.
7b. **Portability scan on shareable content.** When the staged diff touches reusable/publishable content (`skills/**`, `hooks/**`, `agents/**`, docs, examples, fixtures), grep the diff before commit for:
   - **Absolute home paths** - `/Users/<name>/`, `/home/<name>/`. Replace with `$HOME`, `~`, or a placeholder (`<repo-root>`, `<org>/<repo>`). A path is only allowed literal when it's a real fixed system path (`/etc/hosts`, `/usr/local/bin`).
   - **Private identifiers** - employer/org names, internal repo or host names, customer names, connection names, ticket contents, personal emails. Replace with `<org>/<repo>`, `<connection>`, `<internal-host>`. Discover the real values at runtime from the repo/env instead of hardcoding.
   - **Stale model ids** - model names pinned in prose/examples that no longer match what the tool actually uses. Verify against the source of truth (`~/.codex/config.toml`, the CLI binary's own default, provider docs) before changing one; a doc that correctly records an older default the tool still writes is **not** stale.
   Findings block the commit the same way Rule 7 does. Fix, or state out loud why the literal is required.
7c. **Changed-behaviour sweep before push.** For each name, flag, default, message or behaviour the diff renames, removes or changes, search the whole repo, not only the diff (`rg -n -F -- '<old term>'`, so a term that starts with `-` is not read as a flag), including code comments, docstrings, `README`s, `docs/` and skill text. Update every line that still describes the old behaviour in the same commit, or say why it stays (a changelog entry, a migration note). A hit left as it was is a finding, as in Rule 7.
8. **`--auto` has a safety floor.** Even in auto mode, **abort** on: critical review issues, **unresolved PR review comments**, secret-scan hits, test failures, merge conflicts, push rejections, ambiguous mode (no branch-name match). **Still prompt (do not silent-post)** for tracker writes that need `vd:jira` (or equivalent) show-before-execute (Step 12b ticket mirror) - if declined, skip the ticket post and continue the ship. Auto suppresses *judgement-call* prompts (issue creation, version bump level, no-test-runner, journal/docs skip) **and recoverable preflight conditions** (on-target-branch → auto-create feature branch per Rule 1). Auto NEVER suppresses safety violations or direct-push-to-target.
9. **Ticket branch/title invariant.** Use the repository's ticket naming convention
   and title `KEY-123: <past-tense description>`. For a workspace slice, the title is
   the one `vd:openrig-workspace`'s `slice-names.cjs` prints, with no bracket tag
   (see `../git/references/pr-template.md` → *Title*). With no repository convention,
   start new branches with the ticket key. Preserve an existing branch explicitly
   named by the user or already backing a PR; do not rename or delete it merely
   to satisfy a generic naming default. Confirm ambiguous ticket matches.
10. **PR template invariant.** Step 12 must load `references/pr-template.md`
   and the canonical `../git/references/pr-template.md` (sibling git skill) before any
   `gh pr create` or `gh pr edit`. If the repo has a PR template, fill that
   template only. Otherwise use the canonical fallback body. Do not invent
   `Summary` / `Validation` / ad hoc PR bodies. Run a `vd:unslop` pass over
   title and body before posting - no AI tells, no em dashes. Then lint the
   title and body with the repo's PR linter before `gh pr create` and every
   body edit: `fleet pr-lint --title <t> --body-file <f>` (with the org and
   profile its rules name) when `fleet` is on PATH, else the lint command the
   repo's `AGENTS.md` documents. Fix until it exits 0, so the merge gate is
   not the first to see a body problem.
10b. **Before/after for user-visible UI.** Step 12b embeds a before/after pair in
   the PR (and on a confirmed ticket when linked) when the diff changes what a
   user sees. Prefer pairs already captured during cook/fix; otherwise capture
   via `@vercel/before-and-after` or `vd:agent-browser`. Upload only through
   GitHub `user-attachments` (see `references/before-after.md`) - never public
   paste hosts for private work. Capture failure never blocks ship: if capture
   is impossible or costly, note why once and continue. Ticket mirrors still
   require `vd:jira` show-before-execute (Hard rule 8) - skip the ticket post
   if declined. Suppressed by `--skip-screenshots`.
11. **CI green is a merge precondition.** Step 15 watches CI in every mode. Never
   merge - or report the ship as done - while checks are **failing or still
   pending**. The only ways past a non-green state are an explicit user
   *"Merge anyway"*, or `--auto`'s `gh pr merge --auto` (which queues and merges
   **only when CI turns green**). When falling back to an immediate merge (repo
   auto-merge disabled), re-confirm CI state is `SUCCESS` **first** - GitHub's
   `mergeable` field reports merge *conflicts*, not CI status, so it is not a
   substitute for a green-CI check.
   - **Read the named check list, never the watcher exit code.** `gh pr checks --watch`
     exits **0 even when non-required checks fail** (only branch-protection-required
     checks gate its exit) - treating that 0 as "green" merges a red PR. Always parse
     the per-check states (`gh pr checks <n>` → look for any `fail`) before merging.
     A path-filtered `skipping` is fine; a `fail` is not, required or not. (This exact
     trap merged a PR whose whole test matrix was red.)
   - **A red check must be *addressed*, not just reported.** On any `fail`, open the failing
     job's log (`gh run view <run-id> --log-failed` / the job URL), diagnose the root cause, fix it
     (kick back to `vd:cook`/`vd:fix` if non-trivial), commit + push, and let Step 15 re-watch
     the new run. Never leave a ship "done" with red CI. The only non-fix exits are an explicit
     user *"Merge anyway"* or a deliberate `--skip-tests`/documented flake - both stated out loud.
   - **CI green ≠ comments addressed.** A passing code-review-bot check (e.g.
     `review/code-review`) means the bot *ran*, not that its findings are resolved. Bot
     reviewers post inline comments minutes after the PR opens - as a CI job, or via their
     own webhook independent of CI - so they land *after* Step 13 already looked and found
     nothing. So **Step 15b re-runs Step 13's fetch before merge or handoff, whatever
     state CI is in**, and blocks on any thread that is
     `isResolved==false && isOutdated==false` and actionable (human or bot). **0 unresolved
     actionable threads is a merge precondition, alongside green CI** - a safety floor
     `--auto` does not suppress.
12. **Name the repo on every git and gh command.** Discover
   `<owner>/<repo>` from `git -C <path> remote get-url origin` before the first
   write. Scope every command with `git -C <path>` and `gh -R <owner>/<repo>`
   (or `--repo`). Say that repo in each status line. Cwd is not the repo.
12a. **GitLab.** When `origin` is a GitLab host, load `../git/references/gitlab.md`
   before Step 1 and use its `glab` command wherever a step names `gh`. Every rule here
   still holds for a merge request. No runner means no pipeline: say so, and never
   report CI as green.
12b. **PRs open as drafts and go ready when it is time for review.** Create with
    `--draft`. If a PR for this branch already exists, update it; do not open a
    second one. Keep the draft merge-ready: push new commits, refresh the body,
    and follow CI. When the local gates have passed and the PR needs its review,
    run `gh pr ready`: a review bot that skips drafts cannot review until then.
    Marking a PR ready asks for review. It does not authorize a merge; merging
    still needs the user's explicit word.
13. **Auto-release repos** (release-please / semantic-release / changesets): do **not**
   hand-edit `CHANGELOG.md` or the version file - the conventional-commit message drives
   them and CI cuts the version. Detect the tooling (Step 14) and skip the manual bump.
14. **Only `feat`/`fix`/breaking cut a release** under release-please. A branch whose
   commits are all non-releasing types (`refactor`, `docs`, `chore`, `perf`, `test`,
   `style`, `ci`, `build`) lands on main but **no version is cut** - these can't be made
   release-triggering by config. So when a *substantive* change ships under one of those
   types and should be released, either: (a) title the headline commit `feat:`/`fix:`, or
   (b) force it after merge with an empty commit `git commit --allow-empty -m "chore: release X.Y.Z" -m "Release-As: X.Y.Z"` pushed to the release branch. In `--auto`, if the
   whole branch is non-releasing and substantive, surface this and offer the `Release-As` force.

## Pipeline

```
1.  Pre-flight    → branch check, mode detect, status, diff/log summary, other open PRs on the same files (warn)
2.  Link issues   → find related GH issues; optionally create one if none
3.  Merge target  → fetch + merge origin/<target>
4.  Tests         → run each touched package's test command (`scripts/preflight.cjs tests --run`); list each in the PR body
5.  Review        → delegate to code-reviewer subagent (two-pass)
6.  Version bump  → auto-detect version file, patch by default
7.  Changelog     → auto-generate from commits + diff
8.  Journal       → journal-writer subagent (background)
9.  Docs          → docs-manager subagent (background, official only)
10. Commit        → conventional commit, secret scan + portability scan (Rules 7 / 7b)
11. Push          → git push -u origin <branch>
12. PR            → gh -R <owner>/<repo> pr create --draft (or edit the existing PR) using repo template or canonical fallback
12b. Before/after → for user-visible UI: embed before/after in PR (+ ticket comment when linked); skip for non-visual / `--skip-screenshots` - see `references/before-after.md`; a change to text or a layout a person sees (post, email, notification, report) carries a live capture or real-data dry run for the owner's yes before switch-on
13. PR comments   → fetch review threads + human/bot reviews + top-level comments; triage, fix/reply/resolve (re-run Step 4 after any fix); repair silently-resolved threads; re-trigger bot re-reviews and loop until 0 unresolved - see `references/bot-reviewers.md`
14. Release       → `--release` only: detect auto-release tool; tag + push if manual
15. CI watch      → wait for PR checks; on failure diagnose, fix, push and re-watch (every mode, Rule 11)
15b. Re-check comments → RE-RUN Step 13 before any handoff or merge, **whatever CI did** (green, red, still pending, never triggered). Review bots post inline comments on their own schedule - typically 1-5 min after the PR opens - so Step 13's fetch almost always precedes them. Block merge on any unresolved actionable thread (Rule 11). Not suppressed by `--auto`.
16. Merge         → **only** with `--auto`/`--merge` (or an explicit "merge anyway"): `gh pr merge` once Step 15 green AND 15b clear. **A bare ship stops at Step 15b and hands off the PR URL - no merge** (Hard rule 0).
```

**Detailed steps:** see `references/ship-workflow.md`
**Auto-detection logic:** see `references/auto-detect.md`
**PR body template:** see `references/pr-template.md`
**Before/after evidence (PR + ticket):** see `references/before-after.md`
**Bot reviewers (inline reply + per-bot re-review triggers):** see `references/bot-reviewers.md`

## Token efficiency

- Steps 4-5 (tests, review): delegate to subagents; Steps 8-9 (journal, docs): background - never inline their output or block on them. Skip steps via flags when the work already passed this session.
- Step 13 (PR comments): **do not fetch once at t+0 and call it clear** - review bots post asynchronously, typically 1-5 min after the PR opens, so an immediate fetch reliably returns zero and reads as "no feedback". Poll until either actionable threads appear or the configured review bots have reported (a bot's summary/top-level comment, or its check reaching a terminal state), with a sensible cap (~5 min). Only then may you report `PR comments: 0 actionable` and continue.

## Output

Bare ship (no `--auto`/`--merge`) - ends at a green PR, unmerged:

```
✓ Pre-flight: PROJ-123-example-feature, 1 commit, +50/-3 (mode: official, target: main)
✓ Tests: 419 passed, 0 failed
✓ Review: 0 critical
✓ Pushed: origin/PROJ-123-example-feature
✓ PR: https://github.com/<owner>/<repo>/pull/117 → main (draft, <owner>/<repo>)
✓ Before/after: embedded (or skipped - non-visual / --skip-screenshots / <reason>)
✓ CI: green
✓ PR comments: 0 actionable
▸ Merge: left to you - bare ship does not merge. Re-run with --merge (or `gh pr merge`) to land it.
```

With `--auto` / `--merge` - same pipeline, and the final line becomes:

```
✓ Merged: #123 (squash, branch deleted)
```
