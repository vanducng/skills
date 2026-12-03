#!/usr/bin/env python3
"""Writes evals/aws-cache/: a stand-in for the fetched AWS icon cache, one placeholder SVG per path listed in
references/aws-icons.md. The placeholders are drawn here, not taken from AWS: the evals never carry AWS's icons.
Each one holds the marker `eval-placeholder:<file stem>`, which the checks look for to see that an icon was inlined.
Run it again after the reference's tables change."""

import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
REF = HERE.parent / "references" / "aws-icons.md"
SHA = "d2d166c453526471749d520e0db022c459abef759d2946cf2dd1d1c992dc6526"


def signature(n: int, size: int) -> str:
    """A path unique to each placeholder: agents copy path data verbatim even when they drop titles and ids."""
    return f"M{3 + n / 1000:.3f} {size - 9}.25h{size - 6}.5v4.125H{3 + n / 1000:.3f}z"


def main() -> None:
    text = REF.read_text()
    date = re.search(r"aws-icons/(\d{8})/", text)[1]
    root = HERE / "aws-cache" / "diagram-design" / "aws-icons" / date
    shutil.rmtree(HERE / "aws-cache", ignore_errors=True)
    for n, path in enumerate(sorted(set(re.findall(r"`((?:Architecture|Resource)-[^`]+\.svg)`", text)))):
        stem = Path(path).stem
        label = re.sub(r"^(Arch|Res)_(Amazon-|AWS-)?|_(48|32)(_Light|_Dark)?$", "", stem)[:6]
        size = 32 if "Group" in path else 48
        out = root / path
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<svg width="{size}px" height="{size}px" viewBox="0 0 {size} {size}" xmlns="http://www.w3.org/2000/svg" data-eval="eval-placeholder:{stem}">\n'
            f"  <title>eval-placeholder:{stem}</title>\n"
            "  <desc>Placeholder drawn for the diagram-design evals; not an AWS icon.</desc>\n"
            '  <defs><linearGradient id="fill" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4b5563"/>'
            '<stop offset="1" stop-color="#9ca3af"/></linearGradient></defs>\n'
            f'  <rect width="{size}" height="{size}" rx="4" fill="url(#fill)"/>\n'
            f'  <path d="{signature(n, size)}" fill="#ffffff" fill-opacity="0.35"/>\n'
            f'  <text x="{size // 2}" y="{size // 2 + 3}" font-family="sans-serif" font-size="8" text-anchor="middle" fill="#ffffff">{label}</text>\n'
            "</svg>\n"
        )
    (root / ".complete").write_text(SHA + "\n")


if __name__ == "__main__":
    main()
