# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One operator who runs a team of AI coding agents (an OpenRig rig) on a project. Several times a day, on a desktop with a mouse and on a phone, they open the project's board to see what is waiting on them, answer the agents' decisions and document questions, and send notes. Visits come in bursts: a long review in the afternoon, a short check late at night.

## Product Purpose

The tracking board is the operator's side of the team. It shows where the project stands (missions, slices, blocked work, open decisions, the done and decision logs, documents in review) and collects the operator's answers. Success: the operator sees what needs them within seconds, answers without hunting, and sees what each agent did with the answer.

## Positioning

Every pick, note and chat message goes straight to the agent seat that owns the work, and that seat's reply comes back on the same page. A status page or a project tool shows work; this one is a two-way channel with the agents doing it.

## Operating Context

- The board's owner seat renders it from a JSON file after each change; documents are Markdown files converted at render time.
- A small local server serves boards on a private network, signs the operator in, queues feedback batches in order and streams status and replies back.
- The operator also works in terminal panes with the same agents; the board is where decisions and reviews happen.
- Feedback kinds: change, comment, question, idea, chat, and answers to decisions and document question cards.

## Capabilities and Constraints

- Each page is one self-contained HTML file: no CDN, no web fonts or scripts fetched at view time.
- Works on phones (44px touch targets), on desktop with a mouse (denser), in light and dark, and in print.
- Keyboard and screen-reader accessible; respects reduced motion.
- It is a reusable skill: no private names, organisations or hosts in the template or its fixtures.
- Notes stay in the browser until sent; several batches can be with the seat at once.

## Brand Commitments

None beyond the constraints above. The current blue-on-grey look is not a commitment.

## Evidence on Hand

- `fixtures/board.json`, `fixtures/long.json` and the fixture documents: synthetic boards for every state.
- Real usage, measured: answers are about half of all notes; documents get the most notes; seat replies take a median of about 4 minutes and run about 1,800 characters.

## Product Principles

1. What waits on the operator comes first and is never ambiguous about its state.
2. An answer stays visible from the moment it is picked until the agent records it.
3. The page never moves under the operator while they read or write.
4. Dense enough to scan on a desktop, roomy enough to tap on a phone.

## Accessibility & Inclusion

WCAG AA contrast in both themes, visible focus, 44px touch targets on coarse pointers, reduced-motion support.
