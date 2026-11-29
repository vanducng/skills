---
phase: 1
title: "add-export-jobs-table"
status: pending
priority: P2
effort: "2h"
depends_on: []
---

# Phase 1: Add the export jobs table

## Overview
A table that tracks one export per request, with a rollback.

## Files
- **Create:** `db/migrations/20261129_export_jobs.sql`

## Steps
1. Write the migration and its down step.
2. Run it on a copy of the database.

## Success Criteria
- [ ] Migration applies and rolls back cleanly.

## Verify
`npm test`
