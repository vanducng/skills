---
id: design-notes
type: design
status: review
---

# Retry budget: design notes

A synthetic document for the board tests: headings for the rail, a wide table and a long code block for the phone layout, and the usual Markdown inline forms (**bold**, *italic*, `code`, [a link](https://docs.example.test/retry-budget)).

## Context

The sync worker retries every failed call to the partner API with no upper bound. During the last outage one queue grew to forty thousand retries in under an hour, and the retries kept the partner's rate limit saturated after it had recovered.

- Retries are cheap for us and expensive for the partner.
- A retry storm hides the first error behind thousands of copies of the same one.
- Nobody is paged until the queue is already full.

## Options

| Option | Budget | Window | Backoff | On exhaustion | Operator effort | Risk | Recommended |
|---|---|---|---|---|---|---|---|
| A. Fixed budget per job | 5 tries | per job | exponential, 2s base, 5 min cap | dead-letter queue with the last error | none after setup | a burst of failures fills the dead-letter queue | no |
| B. Shared budget per partner | 10% of calls | rolling 10 min | exponential with full jitter | pause the partner's queue and page | one dashboard | one noisy job can starve the others | yes |
| C. Circuit breaker only | unlimited | n/a | none while open | wait for half-open probe | tuning thresholds per partner | retries still pile up while closed | no |

### Why option B

A shared budget keeps the partner's view of us bounded whatever the number of jobs, and pausing the queue turns a silent storm into one page.

## Proposed configuration

```yaml
retry_budget:
  partner_api:
    share_of_calls: 0.10            # at most one retry for every ten first attempts, measured over the window below
    window: 10m
    backoff: { kind: exponential, base: 2s, cap: 5m, jitter: full }
    on_exhausted: { pause_queue: true, page: sync-oncall, message: "partner_api retry budget exhausted: queue paused, see the runbook before resuming" }
```

## Rollout

1. Ship the budget in report-only mode and compare it with last month's traffic.
2. Turn on pausing for one partner, then for all.
3. Remove the old unbounded retry path.

> Report-only mode must log the decision it would have made, so the comparison in step 1 needs no second run.

## Open questions

- [x] Does the partner publish its rate limit? Yes, in the response headers.
- [ ] Should the page go to the sync on-call or the partner owner?
