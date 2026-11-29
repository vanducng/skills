---
title: "Usage metrics"
status: pending
goal: "Customers see their API usage per day."
created: 2026-11-29
mode: default
---

# Usage metrics

## Goal
Customers see their API usage per day.

## Approach
Contract-first: the usage event schema is frozen first, then the ingest worker and the read API are built against it in parallel, then the page joins them.

## Phases

| # | Phase | Status | Depends on | Effort |
|---|---|---|---|---|
| 1 | [freeze-usage-event-schema](phase-01-freeze-usage-event-schema.md) | pending | - | 2h |
| 2 | [add-ingest-worker](phase-02-add-ingest-worker.md) | pending | 1 | 2h |
| 3 | [add-usage-api](phase-03-add-usage-api.md) | pending | 1 | 2h |
| 4 | [wire-usage-page](phase-04-wire-usage-page.md) | pending | 2, 3 | 2h |

