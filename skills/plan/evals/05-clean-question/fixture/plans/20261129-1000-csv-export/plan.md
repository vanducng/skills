---
title: "CSV export for orders"
status: pending
goal: "Shop admins download their orders as CSV."
created: 2026-11-29
mode: default
---

# CSV export for orders

## Goal
Shop admins download their orders as CSV.

## Approach
A background job writes the CSV; the admin page polls an endpoint. Reviewer for every phase: Dana Whitfield.

## Phases

| # | Phase | Status | Depends on | Effort |
|---|---|---|---|---|
| 1 | [add-export-jobs-table](phase-01-add-export-jobs-table.md) | pending | - | 2h |
| 2 | [add-export-endpoint](phase-02-add-export-endpoint.md) | pending | 1 | 2h |
| 3 | [add-export-button](phase-03-add-export-button.md) | pending | 2 | 2h |
| 4 | [document-export](phase-04-document-export.md) | pending | 2 | 2h |

