---
id: questions-plannotator
type: decision-sheet
status: review
---

# Lists app: sync questions

Written the way Plannotator's guide asks questions, so the same file reads as cards in both.

:::question
Where should the losing edit of a sync conflict go?

When two phones edit one list offline, the later save wins and the other edit is lost. Keeping it on the phone needs no server work.

- [ ] Nowhere - lost, as today
- [ ] On the phone, kept for 30 days - cheap
- [ ] On the server, per user - survives a reinstall, needs a retention rule

Recommended: On the phone, kept for 30 days
:::

:::question
Which list opens first?

- Recent lists
- Pinned lists (recommended)
- All lists
:::

:::question-multi
Which exports ship in the first release?

- [ ] CSV
- [ ] Markdown
- [ ] PDF - needs a print layout

Recommended: CSV and Markdown
:::

:::question-text
What should the shared-list feature be called?
:::
