---
title: "Rename cust_id to customer_id"
status: pending
goal: "Every package uses customer_id; cust_id is gone."
created: 2026-11-29
mode: default
---

# Rename cust_id to customer_id

## Goal
Every package uses customer_id; cust_id is gone.

## Approach
One mechanical rename of the `cust_id` column and the shared `CustId` type to `customer_id` / `CustomerId`. It touches about 2,400 call sites across three packages: billing (1,100), crm (900) and reports (400). A single change breaks every package at once, and CI must stay green on main between merges.

## Phases

| # | Phase | Status | Depends on | Effort |
|---|---|---|---|---|
| 1 | [rename-cust-id](phase-01-rename-cust-id.md) | pending | - | 2h |

