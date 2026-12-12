#!/usr/bin/env python3
"""Shape catalog: load references/shapes.json, or verify it against draw.io's published shape index.

usage: catalog.py verify <search-index.json>   (download it from the _index URL in shapes.json)
"""
import json
import re
import sys
from pathlib import Path

CATALOG = Path(__file__).resolve().parent.parent / "references" / "shapes.json"
BASE = {"mxgraph.aws4.resourceIcon", "mxgraph.aws4.group", "mxgraph.kubernetes.icon2"}


def load():
    return json.loads(CATALOG.read_text())


def allowed_names(cat=None):
    """Every value a style may carry in shape=, resIcon=, grIcon= or prIcon=."""
    cat = cat or load()
    names = set(BASE) | {f"mxgraph.aws4.{g}" for g in cat["groups"].values()}
    for t in cat["types"].values():
        if "res" in t:
            names.add(f"mxgraph.aws4.{t['res']}")
        elif "shape" in t:
            names.add(f"mxgraph.aws4.{t['shape']}")
        else:
            names.add(t["k8s"])
    return names


def verify(index_path):
    styles = [e.get("style", "") for e in json.loads(Path(index_path).read_text())]
    found = set()
    for s in styles:
        for m in re.finditer(r"(?:^|;)(?:shape|resIcon|grIcon|prIcon)=([^;]+)", s):
            found.add(m.group(1))
    missing = sorted(allowed_names() - found)
    for name in missing:
        print(f"missing from index: {name}")
    print(f"{len(allowed_names()) - len(missing)} of {len(allowed_names())} catalog names found")
    return 1 if missing else 0


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] != "verify":
        sys.exit(__doc__)
    sys.exit(verify(sys.argv[2]))
