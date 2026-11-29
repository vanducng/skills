---
phase: 2
title: "add-ingest-worker"
status: pending
priority: P2
effort: "2h"
depends_on: [1]
---

# Phase 2: Add the ingest worker

## Overview
Reads events from the queue and stores daily totals.

## Files
- **Create:** `workers/ingest.py`

## Steps
1. Consume, validate, aggregate.

## Success Criteria
- [ ] A fixture event lands in the daily total.

## Verify
`npm test`
