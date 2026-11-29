---
phase: 2
title: "add-retry-scheduler"
status: pending
priority: P2
effort: "2h"
depends_on: [1]
---

# Phase 2: Add the retry scheduler

## Overview
Retries with exponential backoff, five tries.

## Files
- **Create:** `workers/retry.py`

## Steps
1. Schedule, back off, record.

## Success Criteria
- [ ] A failing endpoint gets five attempts.

## Verify
`npm test`
