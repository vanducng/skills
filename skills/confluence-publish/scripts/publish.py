#!/usr/bin/env python3
"""Publish a markdown or HTML report to a Confluence Cloud page in one run: convert, upload images, update, print the URL.

  publish.py REPORT.md|REPORT.html (--page-id ID | --space-id ID --title TITLE [--parent-id ID])
             [--layout standard|wide|full] [--widths JSON|FILE] [--dry-run]

Steps: markdown_to_html.sh (for .md); create the page when --page-id is not given; upload every local <img src> as an
attachment and map its fileId; to_confluence.py with the layout; read a fresh snapshot token; update the body with the
matching --content-width. A re-run uploads the images again (new fileIds) and updates the same page.
--dry-run touches no network: it writes the body with placeholder fileIds and prints the twg commands it would run.
Inline <svg> charts are not handled here: export them to PNG and reference them with <img src>.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from to_confluence import LAYOUTS, convert, load_json  # noqa: E402

IMG = re.compile(r'<img\b[^>]*\bsrc="([^"]+)"', re.I)


def twg_json(args: list[str]) -> dict:
    out = subprocess.run([str(HERE / "twgj.sh"), *args], capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit(f"twg {' '.join(args[:3])} failed: {out.stderr.strip() or out.stdout.strip()}")
    return json.loads(out.stdout)


def find(obj, *keys):
    """The first value under any of `keys`, searched depth-first (twg nests ids and tokens differently per command)."""
    if isinstance(obj, dict):
        for k in keys:
            if obj.get(k) not in (None, ""):
                return obj[k]
        for v in obj.values():
            hit = find(v, *keys)
            if hit is not None:
                return hit
    elif isinstance(obj, list):
        for v in obj:
            hit = find(v, *keys)
            if hit is not None:
                return hit
    return None


def snapshot_token(page_id: str) -> str:
    got = twg_json(["confluence", "content", "get", "--id", page_id, "--draft"])
    token = find(got, "snapshotToken") or find(find(got, "snapshot") or {}, "token")
    if not token:
        sys.exit(f"no snapshot token in `twg confluence content get --id {page_id} --draft`")
    return token


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("source", type=Path)
    ap.add_argument("--page-id")
    ap.add_argument("--space-id")
    ap.add_argument("--parent-id")
    ap.add_argument("--title")
    ap.add_argument("--layout", choices=list(LAYOUTS), default="standard")
    ap.add_argument("--widths", help="header -> px, as inline JSON or a JSON file")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    if not a.page_id and not (a.space_id and a.title):
        ap.error("give --page-id, or --space-id and --title to create the page")
    width = LAYOUTS[a.layout][3]
    src = a.source.resolve()
    html_path = src
    if src.suffix.lower() in (".md", ".markdown"):
        html_path = src.with_suffix(".confluence-source.html")
        subprocess.run([str(HERE / "markdown_to_html.sh"), str(src), str(html_path)], check=True, capture_output=True)
    report = html_path.read_text(encoding="utf-8")

    page_id = a.page_id
    if not page_id:
        cmd = ["confluence", "content", "create", "--space-id", a.space_id, "--content-type", "page", "--title", a.title,
               "--body", "<p>Draft</p>", "--format", "html", "--ack-body-formats", "--content-width", width, "-y"]
        if a.parent_id:
            cmd[5:5] = ["--parent-id", a.parent_id]
        if a.dry_run:
            print("would run: twg " + " ".join(cmd))
            page_id = "DRY-RUN"
        else:
            page_id = str(find(find(twg_json(cmd), "content") or {}, "id") or "")
            if not page_id:
                sys.exit("create returned no page id")
            print(f"created page {page_id}", file=sys.stderr)

    media = {}
    for src_attr in dict.fromkeys(IMG.findall(report)):
        if src_attr.startswith(("http://", "https://")):
            continue
        f = (html_path.parent / src_attr).resolve()
        if not f.is_file():
            sys.exit(f"image not found: {src_attr}")
        if a.dry_run:
            print(f"would upload: {f}")
            media[src_attr] = {"fileId": f"dry-run-{f.stem}"}
            continue
        up = twg_json(["confluence", "content", "attachments", "upload", "--id", page_id, "--file", str(f), "-y"])
        file_id = find(up, "fileId")
        if not file_id:
            sys.exit(f"upload of {f.name} returned no fileId")
        media[src_attr] = {"fileId": file_id}

    body, errors, estimated = convert(report, load_json(a.widths), media, page_id, html_path.parent, layout=a.layout)
    if estimated:
        print("estimated widths (pin them with --widths): " + json.dumps(estimated), file=sys.stderr)
    from to_confluence import lint  # noqa: E402

    problems = errors + lint(body)
    out = src.with_suffix(".confluence-body.html")
    out.write_text(body, encoding="utf-8")
    if problems:
        print("\n".join(f"error: {p}" for p in problems), file=sys.stderr)
        return 1
    update = ["confluence", "content", "update", "--id", page_id, "--body-file", str(out), "--format", "html",
              "--ack-body-formats", "--content-width", width, "-y"]
    if a.dry_run:
        print(f"body: {out}\nwould run: twg " + " ".join(update[:5] + ["--snapshot-token", "<fresh>"] + update[5:]))
        return 0
    res = twg_json(update[:5] + ["--snapshot-token", snapshot_token(page_id)] + update[5:])
    if find(res, "ok") is False:
        sys.exit(f"update failed: {find(res, 'reason')}: {find(res, 'guidance')}")
    content = find(res, "content") or {}
    base, web = find(content, "baseUrl") or "", find(content, "webUrl") or ""
    print(f"updated page {page_id} to version {find(content, 'number')}: {base}{web}")
    print("now check the live page (references/verify.md)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
