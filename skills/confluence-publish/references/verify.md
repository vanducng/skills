# Check the live page

twg reports success when the body is stored, not when it renders the way you meant. Open the page in a signed-in browser with a 1600px window. The Aside REPL works (`aside repl`, `openTab`, then `closeTab`); so does the vd:agent-browser driver. Wait about 10 seconds for the images, then run this in the page:

```js
(() => {
  const doc = document.querySelector(".ak-renderer-document") || document.body;
  const wide = (el) => Math.round(el.getBoundingClientRect().width);
  const content = Math.max(...[...doc.querySelectorAll("p")].map(wide));
  const imgs = [...doc.querySelectorAll("img")];
  const images = imgs.filter((i) => i.naturalWidth >= 600).map((i) => ({ alt: i.alt, rendered: wide(i), natural: i.naturalWidth }));
  const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0).length;
  const tables = [...doc.querySelectorAll("table")].map((t) => ({ width: wide(t),
    header: [...(t.rows[0]?.cells ?? [])].map((c) => [c.innerText.trim(), wide(c)]) }));
  const loose = [...doc.querySelectorAll("p")].filter((p) => /(?:^|[.:;]\s)- \S/.test(p.innerText)).length;
  return JSON.stringify({ window: innerWidth, content, images, broken, tables, loose }, null, 1);
})()
```

Pass when all of these hold:

- **`content` matches the layout:** about 760 for standard (`--content-width narrow`), 960 for wide, and about 1235 for full at a 1600px window. A different number means the page width and `--layout` don't match.
- **Tables:** every table's `width` is at most `content`. A wider table on a standard page means the body was built with `--layout full`: rebuild with the page's layout. Header widths follow the width map in proportion; equal widths mean the cells lost `data-colwidth`.
- **Images:** each one is rendered close to `content`, or to its own natural size if smaller, and `broken` is 0. About 680 means a percentage figure width: rebuild with `to_confluence.py`. An image showing the old picture means the body still points at the previous `fileId`.
- **Lists:** `loose` is 0. A higher count means a markdown list became dashes in a paragraph: convert the markdown with `markdown_to_html.sh`.
- **Readable charts:** a chart's text is readable at its rendered width (`charts.md`). Otherwise move it to an appendix or attach it as a file.
- **Line breaks:** take one screenshot of the top of the page and one of a table. Lines that break mid-sentence mean hard-wrapped text: use `--wrap=none`, which `markdown_to_html.sh` does.

Report the numbers you measured, not that the update command exited 0.
