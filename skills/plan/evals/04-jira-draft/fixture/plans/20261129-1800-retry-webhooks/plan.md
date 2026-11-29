---
title: "Retry failed webhooks"
status: pending
goal: "Failed webhook deliveries retry with backoff and land in a dead-letter list."
created: 2026-11-29
mode: default
---

# Retry failed webhooks

## Goal
Failed webhook deliveries retry with backoff and land in a dead-letter list.

## Approach
From the incident write-up https://docs.example.com/incidents/2026/11/27/webhook-outage-postmortem-final-v3?tab=timeline&section=root-cause and the design review in https://github.com/acme/shop/pull/4821#discussion_r1838822917 . Raised by Priya Raman; Tomas Lindqvist owns the scheduler.

## Phases

| # | Phase | Status | Depends on | Effort |
|---|---|---|---|---|
| 1 | [add-delivery-attempts-table](phase-01-add-delivery-attempts-table.md) | pending | - | 2h |
| 2 | [add-retry-scheduler](phase-02-add-retry-scheduler.md) | pending | 1 | 2h |
| 3 | [add-dead-letter-view](phase-03-add-dead-letter-view.md) | pending | 2 | 2h |

