---
phase: 3
title: "add-usage-api"
status: pending
priority: P2
effort: "2h"
depends_on: [1]
---

# Phase 3: Add the usage API

## Overview
GET /usage returns daily totals for a customer.

## Files
- **Create:** `api/usage.py`

## Steps
1. Add the handler over the totals table.

## Success Criteria
- [ ] GET /usage returns the fixture total.

## Verify
`npm test`
