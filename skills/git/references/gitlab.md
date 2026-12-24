# GitLab merge requests with glab

Read this when `git remote get-url origin` is a GitLab host, self-managed ones included. The rules of `git`, `ship` and `code-review` stay the same; only the commands change. Checked with glab 1.141 and GitLab 19.7.

Where a skill says pull request, read merge request. Never fall back to `gh`.

## Commands

Name the repo on every command: `-R https://<host>/<group>/<project>`. `glab api` takes no `-R`: set `GITLAB_HOST=<host>` and use the numeric id or the URL-encoded path (`<group>%2F<project>`).

| Step | GitHub | GitLab |
|---|---|---|
| Existing one for this branch | `gh pr list --head <b>` | `glab mr list --source-branch <b> -F json` |
| Create a draft | `gh pr create --draft --body-file f` | `glab mr create --draft --source-branch <b> --target-branch <t> --title "<title>" --description-file f --yes` |
| Edit the body | `gh pr edit --body-file f` | `glab mr update <iid> --description-file f --yes` |
| Mark ready | `gh pr ready` | `glab mr update <iid> --ready --yes` |
| Read state | `gh pr view --json ...` | `glab mr view <iid> -F json` |
| Diff | `gh pr diff` | `glab mr diff <iid>` |
| Checks | `gh pr checks` | `glab ci status -b <b> -F json`; job log: `glab ci trace <job id>` |
| Open threads | GraphQL `reviewThreads` | `glab mr note list <iid> --state unresolved -F json` |
| Reply in a thread | `.../comments/<id>/replies` | `glab mr note create <iid> --reply <discussion id> -m "<text>"` |
| Resolve a thread | `resolveReviewThread` | `glab mr note resolve <iid> <discussion id>` |
| Inline finding | `POST .../reviews` | `glab mr note create <iid> --file <path> --line <n> -m "<text>"` |
| Merge | `gh pr merge` | see Merging |

`<iid>` is the number in the URL, not the global `id`. The template is in `.gitlab/merge_request_templates/`; fill it instead of the fallback body.

## Reading the state

`glab mr view -F json`, field `detailed_merge_status`:

| Value | Meaning |
|---|---|
| `mergeable` | GitLab would merge it. Says nothing about a review |
| `draft_status` | still a draft |
| `discussions_not_resolved` | open threads, and the project requires them closed |
| `not_approved` | a required approval is missing. Never work around it |
| `ci_still_running`, `ci_must_pass` | a pipeline is unfinished or did not pass, and something asks for it: the project setting, or auto-merge |
| `checking`, `unchecked`, `preparing` | not computed yet: read again |

- A `pending` job that never starts has no runner that takes its tags. It is not a slow pipeline. Run the repo's check locally, paste the output in the merge request, and say that no pipeline ran.
- `skipped` and `canceled` are not green.
- Do not cancel a pipeline to tidy up: with auto-merge on, a canceled one blocks the merge.

## Merging

Only on the user's explicit word, as everywhere.

`glab mr merge` turns auto-merge on by default. With no runner, the merge request then waits forever and reads `ci_must_pass`, even when the project does not require a pipeline. To merge now, pass both flags:

```bash
glab mr merge <iid> -R <repo url> --auto-merge=false --sha <reviewed head> --yes
```

`--sha` makes GitLab refuse a head nobody reviewed. Afterwards read back `state`, `merge_commit_sha` and the target branch.

If auto-merge is already on (`merge_when_pipeline_succeeds: true`), somebody chose it. Say so, and cancel it only when the user asked for the merge now:

```bash
glab api -X POST projects/<id>/merge_requests/<iid>/cancel_merge_when_pipeline_succeeds
```

Never turn off "Pipelines must succeed", an approval rule or a protected branch to get a merge through. Report the block and stop.

## Not available here

- `scripts/wait-for-checks.sh`, `scripts/wait-for-merge-ready.sh` and the PR merge guard hook read GitHub only. Use `glab ci status --wait` and read the state fields above before a merge.
- Images: `glab mr note create <iid> --attach <file>` uploads to the project. Do not use a public host.
