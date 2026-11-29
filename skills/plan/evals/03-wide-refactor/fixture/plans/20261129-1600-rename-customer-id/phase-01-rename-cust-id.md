---
phase: 1
title: "rename-cust-id"
status: pending
priority: P2
effort: "2h"
depends_on: []
---

# Phase 1: Rename cust_id

## Overview
Rename the column and the type everywhere.

## Files
- **Modify:** `packages/billing/**`
- **Modify:** `packages/crm/**`
- **Modify:** `packages/reports/**`
- **Modify:** `db/schema.sql`

## Steps
1. Rename the column.
2. Rename the type.
3. Fix every call site.

## Success Criteria
- [ ] No cust_id left.
- [ ] CI green.

## Verify
`npm test`
