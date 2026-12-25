---
name: Tracking board
description: The operator's planning board for a team of AI agents.
colors:
  shell: "#1f3a34"
  shell-rail: "#2b4a43"
  shell-ink: "#eef2ec"
  board-ground: "#e9ece6"
  card-stock: "#fbfaf5"
  slot-line: "#d3d8cf"
  control-line: "#7d877f"
  action-ink: "#ffffff"
  ink: "#1b211f"
  ink-soft: "#4b5651"
  action: "#0f5c8a"
  state-decide: "#f2d14b"
  state-todo: "#e6d2a4"
  state-seat: "#93bde0"
  state-done: "#a3d39a"
  state-blocked: "#e8a093"
  print-ink: "#000"
  print-rule: "#555"
typography:
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  question:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
  input:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  xs: "2px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  card-head-decide:
    backgroundColor: "{colors.state-decide}"
    textColor: "{colors.ink}"
    width: "104px"
  card-head-seat:
    backgroundColor: "{colors.state-seat}"
    textColor: "{colors.ink}"
    width: "104px"
  card-stem:
    backgroundColor: "{colors.card-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  send-button:
    backgroundColor: "{colors.state-decide}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "36px"
  option-picked:
    backgroundColor: "#dcebf4"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
---

# Design System: Tracking board

Dark-theme values, the light and dark token blocks and the density rules live in `template.html` (`:root`, `:root[data-theme="dark"]`, and the `pointer: fine` block); this file records the rules behind them.

## Overview

**North star: the planning board.** A slotted T-card board from a workshop or ward office: an enamel-green frame, a pale board, and every job a card whose coloured head says where it is. The operator reads the board by colour first and words second, then answers in place.

Key characteristics:
- The shell (top bar, rail, Annotate tray) is enamel green; the work sits on a pale green-grey board.
- Every item waiting on the operator is a card with a coloured head on its left (a strip on top on phones).
- Five state colours form a strict code; one blue marks what can be pressed.
- Dense on a desktop with a mouse (14px body, 36px controls); 44px touch targets on phones.

## Colors

- **Shell** `#1f3a34` (bar, Annotate tray) and **shell rail** `#2b4a43`, with **shell ink** `#eef2ec`. Inside the shell, tokens are re-pointed so controls read light on green.
- **Board ground** `#e9ece6`, **card stock** `#fbfaf5`, **slot line** `#d3d8cf`, **ink** `#1b211f`, **ink soft** `#4b5651`.
- **Action** `#0f5c8a`: links, the picked option, focus. Nothing else is blue.
- **State code:** decide `#f2d14b`, to do `#e6d2a4`, with the seat `#93bde0`, recorded `#a3d39a`, blocked `#e8a093`. Card heads carry ink text at 6.5:1 or better in both themes.

**The State Code Rule.** A state colour appears only where it names a state: a card head, a rail key, a count swatch. Never as decoration, a section tint, or a brand accent.

**The One Blue Rule.** Blue means "you can press this". A blue that does not act is a bug.

## Typography

System sans only (no web fonts: the page is one self-contained file). Rank comes from weight and case, not from many sizes: title 22px/700, body and questions 14px (400 and 650), labels 12px/700 uppercase with 0.06em tracking. Counts use tabular figures. Text inputs are 16px so iOS does not zoom; code and data use the system monospace, never as decoration.

## Layout

Rail (232px, resizable) and bar are the shell; Waiting on you leads the page under a one-line counts strip. Cards stack in slots 6px apart; a card is a 104px head column plus its stem. Below 700px the head becomes a strip on top. One text lane: every stem's text starts 12px after its head.

## Elevation & Depth

Flat. Cards declare elevation once, with a 1px slot-line border and no shadow. The Changes and note panels are the only raised surfaces.

## Shapes

8px on cards and controls, 12px on option rows, pills for tags and the Reply button.

## Components

- **Decision card:** yellow head with the id and a state word (Decide, Picked, With the seat); the question; options as radio rows with the recommended one tagged; a step line and Reply. The head turns blue on Send and the card leaves when the seat records the decision.
- **Ask card:** buff "To do" head, the ask, its link on the right.
- **Document question card:** yellow "Question / Document" head, linked to its card in the document.
- **Counts strip:** swatch, count and word per state; the slices bar beside it.
- **Annotate tray:** shell green, what is with the seat on the left, Notes, a yellow Send (n), Done.

Print is black ink (`#000`) and `#555` rules on white, with the shell hidden. State swatches in the rail and counts strip use 2px corners.

Known drift, not part of the system: older one-off radii in the template (3, 4, 5, 6, 9, 10, 13, 18px) on the chat, diagram and note controls. Bring them onto the scale when those parts are next touched.

## Do's and Don'ts

- Do keep every waiting item a card with a state head.
- Do keep picks visible after Send until the seat records them.
- Don't tint whole sections or cards with state colours; only the head carries it.
- Don't use big-number stat tiles; counts are a strip.
- Don't add a second accent colour; blue is the only action colour.
- Don't fetch fonts or scripts at view time.
