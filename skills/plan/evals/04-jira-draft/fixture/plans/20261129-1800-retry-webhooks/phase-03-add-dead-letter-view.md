---
phase: 3
title: "add-dead-letter-view"
status: pending
priority: P2
effort: "2h"
depends_on: [2]
---

# Phase 3: Add the dead-letter view

## Overview
Lists deliveries that ran out of tries.

## Files
- **Create:** `web/webhooks/DeadLetters.tsx`

## Steps
1. Render the list with a retry button.

## Success Criteria
- [ ] A delivery out of tries shows up.

## Verify
`npm test`
