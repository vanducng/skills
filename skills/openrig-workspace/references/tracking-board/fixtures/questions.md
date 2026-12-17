---
id: questions
type: decision-sheet
status: review
---

# Sync worker: open questions

The questions below decide how the sync worker spends its retries. Each one is a card on the board.

## Retry budget

:::question
Which retry budget should the sync worker use?

One noisy job should not starve the others. A <b>shared</b> budget needs one counter per partner.

- [ ] Fixed per job - simple, no shared state
- [ ] Shared per partner - bounded load on the partner
- [ ] Circuit breaker only

Recommended: Shared per partner
:::

:::question-multi
Which alerts should page the on-call engineer?

- [ ] Queue depth over 1,000
- [ ] Retry budget spent
- [ ] Partner error rate over 5%

Recommended: Queue depth over 1,000 and Retry budget spent
:::

## Rollout

:::question-text
What should the release note say to partners?

One or two sentences; partners read it in their portal.
:::

:::question
Which week does the rollout start?

- [ ] Week 1
- [x] Week 2 - after the freeze
- [ ] Week 3

Recommended: Week 2
Answered: reviewer@example.com, 2026-12-16
:::

::: {#plain onclick=alert(1) .evil data-x=1}
This paragraph sat in an unknown block.
:::
