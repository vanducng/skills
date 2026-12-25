## Arena

For a slice where one attempt could lock in the wrong shape (a new page, an API, a data query), several writers build the same slice at once and one result ships. A small fix with one obvious shape stays with one writer. This rig has {{count}} writers: {{writers}}.

| Step | Who | What |
|---|---|---|
| Frame | {{lead}} | The slice SPEC is the contract; every candidate gets the same queue text. The lead writes 3 to 6 gradeable criteria in the slice's `reports/arena-rubric.md`. Candidates do not read the `reports/arena-*` files |
| Fan out | 2 to {{count}} writers, {{default}} by default | Each in its own worktree `<repo>-<slice-id>-c<n>` on branch `<slice branch>-c<n>`. Local commits only, nothing pushed. Each runs the local gate and hands back its head and a short rationale: the alternatives it weighed and what it rejected. No candidate reads another's worktree. A candidate with no result is a dropout: go on without it and note it |
| Cross-judge | {{judge}} | Scores each candidate by worktree name on each criterion and recommends a base, in `reports/arena-judge.md`. A score is not the verdict |
| Pick | {{lead}} | Reads each candidate's diff, not its summary, and scores it criterion by criterion. Agreement with the judge confirms the pick. On disagreement, read both rationales first. On a tie, take the cleaner boundary or the smaller API |
| Graft | the base's writer | Ports what the lead lists from the others, usually one or two things each, by hand in its own worktree. Then `simplify`, and the branch takes the slice's name |
| Verify | {{qa}}, then {{verdict}} | As for any slice, on the grafted head. Then one pull request |

- Candidates that agree on one shape: ship that shape, no graft. Candidates far apart: the SPEC was too loose; fix it and run again, do not average them.
- A defect the arena missed: fix the frame and run again, or go back to the graft. Do not patch around it.
- The slice's `reports/arena.md` names the base and why, the judge's result, each graft with its source, what was rejected, agreement or dropouts, and the verification result.
- The verdict comes from {{verdict}} on fresh context, never from the judge that scored the candidates, and no seat judges a head it wrote.
- The hotspot rule holds between slices, not between the candidates of one slice.
- Cleanup: once `reports/arena.md` is written, remove the other candidates' worktrees and branches with the repo's remove command.
