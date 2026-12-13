# Build plan from designs

Load this at step 5 only. The plan is inferred from the locked screens and journeys, not from a spec written earlier.

## Prompt template

Fill the user's pinned stack. Leave unpinned layers as "recommend … that aligns with the app." Do not invent pins they did not state.

```text
Alright perfect, let's create the build plan for the app. Here's the tech stack:

- {pinned language / UI, or "recommend language and UI that aligns with the shape"}
- {pinned auth / database, or "recommend an auth/database approach that aligns with the app"}
- {pinned payments, or omit this line}
- {any other pin: notifications, analytics, file storage, ...}

Write the plan from the designs, not from a spec:

- Each screen becomes ordered tasks, and every task points at its screen
- Include style tokens: colour, type, spacing
- Check: every state from the prototype (empty, denied, retry, not-now, error) is in the plan
- Stack table: Layer / Choice / Why
- Data model
- Phased build plan starting at phase 0, each phase a checklist with a "done when" test
```

Ashby's on-screen prompt (Chatterbox, iOS) was:

```text
Alright perfect, let's create the build plan for the app. Here's the tech stack:
• Swift
• Recommend an auth/database approach that aligns with the app
• RevenueCat for payments
```

He later said: `Let's swap Supabase for Convex and analytics for PostHog`. Treat stack recommendations as drafts. Swap in the tools the user actually wants.

## What the plan file must contain

Write `{dir}/build-plan.md` under the injected `Plans:` path with these sections, in this order:

1. **Principle** - one paragraph inferred from the designs (where state lives, what is offline, what the server is for).
2. **Stack table** - `Layer | Choice | Why`. Cover language/UI, local storage, auth, database, files, server code, payments, notifications, analytics, packaging. Mark `recommended` vs `pinned by user`.
3. **Architecture** - short. How the screens' behaviour maps onto that stack. No extra subsystems the designs do not need.
4. **Data model** - tables/collections the screens imply, with the fields you can see.
5. **Style tokens** - colour, type (the locked pairing), spacing, shared components. Point at `style.md` and the screen boards.
6. **Phases** - start at **phase 0** (accounts and project setup). Then design system / tokens, then the core loop, then accounts/sync/payments if the designs have them. Ashby's Chatterbox plan kept the app offline-only until a later phase and free until payments, so the core loop was proven first. Screen numbers refer to the design canvas.
7. **Screen → tasks** - for every frozen screen, an ordered task list. Every task names its screen.
8. **States checklist** - every missing state caught in step 4 appears as a task or a "done when" line.
9. **Open questions** - only what the designs cannot answer (legal, store review, third-party limits).

Keep it short enough that an agent can follow it without a second spec. Ashby called the result "relatively short and succinct" and then started phase 0 from it.

## After the file is written

1. Show the stack table. Ask if any recommended row should be swapped.
2. Confirm every step-4 state is in section 8. If one is missing, add it before offering phase 0.
3. Do **not** start phase 0 in this skill. Hand off: `vd:cook` on this build plan, or `vd:plan` if the work must sequence into an existing codebase.
