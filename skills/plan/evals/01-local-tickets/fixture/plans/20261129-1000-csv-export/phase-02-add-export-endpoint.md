---
phase: 2
title: "add-export-endpoint"
status: pending
priority: P2
effort: "2h"
depends_on: [1]
---

# Phase 2: Add the export endpoint

## Overview
POST /exports starts a job, GET /exports/:id returns its state and the file link.

## Files
- **Create:** `api/exports.ts`
- **Modify:** `api/routes.ts`

## Steps
1. Add the two handlers.
2. Write the CSV in the job runner.

## Success Criteria
- [ ] GET returns done and a link for a finished job.

## Verify
`npm test`
