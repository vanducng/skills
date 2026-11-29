---
phase: 4
title: "wire-usage-page"
status: pending
priority: P2
effort: "2h"
depends_on: [2, 3]
---

# Phase 4: Wire the usage page

## Overview
The page shows the chart from the API, fed by the worker.

## Files
- **Create:** `web/usage/UsagePage.tsx`

## Steps
1. Fetch and render.
2. End-to-end check with the worker running.

## Success Criteria
- [ ] The page shows a total sent through the worker.

## Verify
`npm test`
