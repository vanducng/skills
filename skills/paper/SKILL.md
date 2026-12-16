---
name: paper
description: "Read and write Paper design files through the Paper MCP server. Use when the user mentions Paper, paper.design, a Paper canvas or artboard, design-to-code from Paper, or code-to-design onto Paper. Not for generic UI quality scoring (vd:uiuxdesign), motion decisions (vd:design-eng), or HTML design artifacts that are not a Paper file (vd:opendesign)."
license: MIT
metadata:
  author: vanducng
  version: "1.0.0"
---

# Paper

Paper is an HTML/CSS canvas. Agents read and write the open file through the `paper` MCP server. Do the design task. Do not recap this file.

## When this applies

| This skill | Not this skill |
| --- | --- |
| Read or change a Paper file, artboard, token, or frame | UI quality score, a11y audit, design-system choice (`vd:uiuxdesign`) |
| Turn a selected Paper frame into code, or push repo styles onto the canvas | Motion, easing, springs (`vd:design-eng`) |
| Pull real content into a Paper frame from another connected MCP server | A standalone HTML artifact with no Paper file (`vd:opendesign`) |

## Connection

Use one Paper server, not two.

- At the desk, with Paper Desktop installed: stdio command `$HOME/.paper/bin/paper mcp`. Desktop installs that CLI the first time it opens. Reads and writes hit the open file. The CLI can list tools when Desktop is closed; writes need Desktop running and a file open.
- Away from the desk, or on a host with no Paper Desktop (cloud agents, the Linux fleet): `https://mcp.paper.design`. Sign in once when the client asks. Do not also add the local stdio server.

If the `paper` tools are missing, say so and stop. Do not invent a canvas or fake a tool result.

## First call

Once per session, call `get_guide` with topic `paper-mcp-instructions` and follow that guide over this file when they differ. Pass `fileId` on later calls. Do not invent node ids. Read them from `get_selection`, `get_basic_info`, or `get_children`.

## Working on a file

1. Confirm which file is open. If none is open, ask for one. New work goes on its own page, not over an existing frame the user did not select.
2. Read before writing: selection, tree summary, JSX or computed styles, tokens. Prefer the selected frame as the target.
3. Build with flex layouts and real text. Paper exports HTML/CSS. Placeholder copy is a miss when the user has real content available from another connected server (Notion, the repo, a CMS).
4. Check with `get_screenshot` before calling the change done. Fix what the screenshot shows, not what the tool call claimed.
5. Call `finish_working_on_nodes` when the edit is finished so the working marker clears.

## Design to code, and back

From Paper to a repo: read the selected frame, then implement it in the project's existing stack and conventions. Start with one frame. A large page in one pass drifts.

From a repo to Paper: read the project's tokens, theme, or stylesheets, then draw on a new page. Use those values, not a generic palette.

Token import from Figma needs the Figma MCP server in the same agent, and a selected element that actually uses the variable or style. Figma SVG fills and inset borders do not translate cleanly. Say what did not carry over.

## Limits

- Restart the agent session if Paper tools disappear mid-chat. A long session is the usual cause.
- Free plans meter MCP calls. A limit that does not reset after a Pro upgrade needs a Desktop update and a restart.
- Do not commit Paper auth, OAuth tokens, or `~/.paper` credentials.
