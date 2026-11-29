---
phase: 1
title: "add-delivery-attempts-table"
status: pending
priority: P2
effort: "2h"
depends_on: []
---

# Phase 1: Add the delivery attempts table

## Overview
One row per delivery attempt.

## Files
- **Create:** `db/migrations/20261129_delivery_attempts.sql`

## Steps
1. Migration with rollback.

## Success Criteria
- [ ] Applies and rolls back.

## Verify
`npm test`
