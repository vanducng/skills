---
phase: 3
title: "add-export-button"
status: pending
priority: P2
effort: "2h"
depends_on: [2]
---

# Phase 3: Add the export button

## Overview
An Export button on the orders page that polls until the file is ready.

## Files
- **Modify:** `web/orders/OrdersPage.tsx`

## Steps
1. Add the button and the poll.
2. Show the download link.

## Success Criteria
- [ ] Clicking Export ends with a download.

## Verify
`npm test`
