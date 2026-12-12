#!/usr/bin/env python3
"""Validate a .drawio file. Prints one line per finding; exits 1 on any error (warnings pass).

usage: validate.py file.drawio

Errors: E_XML not well-formed · E_STRUCT not mxfile>diagram>mxGraphModel>root with cells 0 and 1, or a
background · E_COMPRESSED page stored compressed · E_DUP_ID id used twice in the file (root cells 0 and 1
repeat per page, as draw.io writes them) · E_PARENT parent
missing · E_EDGE_REF edge source/target missing or not a vertex · E_SHAPE shape/resIcon/grIcon/prIcon not in
references/shapes.json · E_ICON_STROKE resourceIcon without strokeColor=#ffffff or direct aws4 shape without
strokeColor=none · E_OVERLAP sibling vertices overlap · E_OUTSIDE child outside its container · E_NESTING AWS
groups out of order (cloud > account > region > vpc > az > subnet > security group) · E_TITLE / E_LEGEND page
without title or legend · E_FLOW_LABEL edge without a label · E_STEPS step badges not 1..n or not repeated in
the legend · E_CROWDED over 30 icons. Warning: W_CROWDED over 20 icons.

Routing (paths are rebuilt from the file: pinned ports plus waypoints, as draw.io draws them with
edgeStyle=none): E_ROUTE edge without pinned exit and entry ports, so its path is unknown · E_EDGE_THROUGH a
segment crosses a vertex that is not one of its ends, a container holding neither end, or its own end ·
E_EDGE_TITLE a segment crosses a container's title band · E_EDGE_OVERLAP two edges run on one line or closer
than 16 px side by side · E_ARROW_SIDE an edge leaves or enters through a side that faces away from the
other end, or its last segment is not a straight run of at least 12 px into the target's border ·
E_ICON_LABEL an edge crosses an icon's label · E_LABEL_OVERLAP an edge label or step badge covers a vertex,
an icon label, a title band, another label or another badge.
"""
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalog  # noqa: E402
import route  # noqa: E402
from route import (edge_label_rect, faces_away, label_rect, parallel_overlap, path_length,  # noqa: E402
                   point_at, rects_overlap, seg_hits_rect, side_of, title_rect)

LEVEL = {"group_aws_cloud_alt": 0, "group_account": 1, "group_region": 2, "group_vpc2": 3,
         "group_availability_zone": 4, "subnet": 5, "group_security_group": 6, "group_auto_scaling_group": 6}
NEEDS = {"subnet": 3, "group_availability_zone": 3, "group_vpc2": 2}  # must sit inside this level
WARN_ICONS, MAX_ICONS = 20, 30


def style_of(cell):
    out = {}
    for part in (cell.get("style") or "").split(";"):
        if part:
            k, _, v = part.partition("=")
            out[k] = v
    return out


def rect(cell):
    g = cell.find("mxGeometry")
    if g is None or g.get("relative") == "1":
        return None
    return tuple(float(g.get(k, 0)) for k in ("x", "y", "width", "height"))


def group_level(st):
    if st.get("shape") != "mxgraph.aws4.group":
        return None
    name = st.get("grIcon", "").removeprefix("mxgraph.aws4.")
    if name == "group_security_group" and st.get("grStroke") == "0":
        name = "subnet"
    return name if name in LEVEL else None


def check_page(diagram, allowed, seen_ids, report):
    page = diagram.get("name") or diagram.get("id") or "?"
    model = diagram.find("mxGraphModel")
    if model is None:
        code = "E_COMPRESSED" if (diagram.text or "").strip() else "E_STRUCT"
        return report(code, page, "-", "page has no uncompressed mxGraphModel")
    if model.get("background"):
        report("E_STRUCT", page, "-", "remove background= (exports should be transparent or white)")
    root = model.find("root")
    cells = root.findall("mxCell") if root is not None else []
    byid = {}
    for c in cells:
        cid = c.get("id")
        if cid in seen_ids or cid in byid:
            report("E_DUP_ID", page, cid, "id is used more than once in the file")
        if cid not in ("0", "1"):  # draw.io repeats the two root cells on every page
            seen_ids.add(cid)
        byid[cid] = c
    if "0" not in byid or "1" not in byid:
        return report("E_STRUCT", page, "-", "cells 0 and 1 are required")
    for c in cells:
        cid, st, parent = c.get("id"), style_of(c), c.get("parent")
        if cid != "0" and parent not in byid:
            report("E_PARENT", page, cid, f"parent {parent!r} does not exist")
        if c.get("edge") == "1":
            for end in ("source", "target"):
                other = byid.get(c.get(end))
                if other is None or other.get("vertex") != "1":
                    report("E_EDGE_REF", page, cid, f"{end} {c.get(end)!r} is not a vertex on this page")
            if not (c.get("value") or "").strip():
                report("E_FLOW_LABEL", page, cid, "edge has no label")
        for key in ("shape", "resIcon", "grIcon", "prIcon"):
            v = st.get(key)
            if v and (key != "shape" or v.startswith("mxgraph.")) and v not in allowed:
                report("E_SHAPE", page, cid, f"{key}={v} is not in references/shapes.json")
        shape = st.get("shape", "")
        stroke = st.get("strokeColor", "").lower()
        if shape == "mxgraph.aws4.resourceIcon" and stroke != "#ffffff":
            report("E_ICON_STROKE", page, cid, "resourceIcon needs strokeColor=#ffffff")
        elif shape.startswith("mxgraph.aws4.") and shape not in ("mxgraph.aws4.group", "mxgraph.aws4.resourceIcon") \
                and stroke != "none":
            report("E_ICON_STROKE", page, cid, f"{shape} is a direct shape: strokeColor=none")

    kids = {}
    for c in cells:
        p = byid.get(c.get("parent"))
        if c.get("vertex") == "1" and p is not None and p.get("edge") != "1" and rect(c):
            kids.setdefault(c.get("parent"), []).append(c)
    for parent, group in kids.items():
        for i, a in enumerate(group):
            ax, ay, aw, ah = rect(a)
            for b in group[i + 1:]:
                bx, by, bw, bh = rect(b)
                if ax < bx + bw and bx < ax + aw and ay < by + bh and by < ay + ah:
                    report("E_OVERLAP", page, a.get("id"), f"overlaps sibling {b.get('id')}")
            pr = rect(byid[parent]) if parent not in ("0", "1") else None
            if pr and (ax < 0 or ay < 0 or ax + aw > pr[2] or ay + ah > pr[3]):
                report("E_OUTSIDE", page, a.get("id"), f"lies outside its container {parent}")

    for c in cells:
        level = group_level(style_of(c))
        if level is None:
            continue
        ancestors, p = [], byid.get(c.get("parent"))
        while p is not None:
            lv = group_level(style_of(p))
            if lv:
                ancestors.append(LEVEL[lv])
            p = byid.get(p.get("parent"))
        if ancestors and ancestors[0] >= LEVEL[level]:
            report("E_NESTING", page, c.get("id"), f"{level} sits inside a group of the same or a lower level")
        if level in NEEDS and NEEDS[level] not in ancestors:
            want = next(k for k, v in LEVEL.items() if v == NEEDS[level])
            report("E_NESTING", page, c.get("id"), f"{level} must sit inside {want}")

    check_routes(page, cells, byid, report)

    roles = {style_of(c).get("archRole") for c in cells}
    if "title" not in roles:
        report("E_TITLE", page, "-", "page has no title cell (archRole=title)")
    if "legend" not in roles:
        report("E_LEGEND", page, "-", "page has no legend (archRole=legend)")
    steps = sorted(int(c.get("value")) for c in cells if "archBadge" in style_of(c) and c.get("value", "").isdigit())
    legend = sorted(int(c.get("value")) for c in cells if "archLegend" in style_of(c) and c.get("value", "").isdigit())
    if steps != list(range(1, len(steps) + 1)):
        report("E_STEPS", page, "-", f"step badges must run 1..n, got {steps}")
    elif steps != legend:
        report("E_STEPS", page, "-", f"legend repeats steps {legend}, page has {steps}")
    icons = sum(1 for c in cells if re.match(r"mxgraph\.(aws4\.(?!group$)|kubernetes\.)", style_of(c).get("shape", "")))
    if icons > MAX_ICONS:
        report("E_CROWDED", page, "-", f"{icons} icons; split the page (limit {MAX_ICONS})")
    elif icons > WARN_ICONS:
        report("W_CROWDED", page, "-", f"{icons} icons; aim for {WARN_ICONS} or fewer")


def num(v, default=0.0):
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


def check_routes(page, cells, byid, report):
    absr = {}

    def abs_rect(cid):
        if cid not in absr:
            c = byid[cid]
            r = rect(c)
            if r is None or c.get("vertex") != "1":
                absr[cid] = None
            else:
                p = byid.get(c.get("parent"))
                o = abs_rect(p.get("id")) if p is not None and p.get("vertex") == "1" else None
                absr[cid] = (r[0] + (o[0] if o else 0), r[1] + (o[1] if o else 0), r[2], r[3])
        return absr[cid]

    def ancestors(cid):
        out, p = set(), byid[cid].get("parent")
        while p in byid and byid[p].get("vertex") == "1":
            out.add(p)
            p = byid[p].get("parent")
        return out

    has_kids = {c.get("parent") for c in cells if c.get("vertex") == "1" and rect(c)}
    shapes = {c.get("id"): abs_rect(c.get("id")) for c in cells if c.get("vertex") == "1" and rect(c)}
    containers = {cid for cid in shapes if cid in has_kids or style_of(byid[cid]).get("container") == "1"}
    bands = {cid: title_rect(shapes[cid], byid[cid].get("value", ""), byid[cid].get("style", ""))
             for cid in containers if style_of(byid[cid]).get("verticalAlign") == "top"}
    leaves = {cid: r for cid, r in shapes.items() if cid not in containers}
    labels = {cid: label_rect(r, byid[cid].get("value", "")) for cid, r in leaves.items()
              if style_of(byid[cid]).get("verticalLabelPosition") == "bottom" and byid[cid].get("value")}

    paths, marks = {}, []
    for c in cells:
        if c.get("edge") != "1" or c.get("source") not in shapes or c.get("target") not in shapes:
            continue
        eid, st = c.get("id"), style_of(c)
        if not all(k in st for k in ("exitX", "exitY", "entryX", "entryY")):
            report("E_ROUTE", page, eid, "no pinned exitX/exitY/entryX/entryY: the path is unknown; regenerate")
            continue
        s, t = shapes[c.get("source")], shapes[c.get("target")]
        g = c.find("mxGeometry")
        o = abs_rect(c.get("parent")) if byid.get(c.get("parent")) is not None and \
            byid[c.get("parent")].get("vertex") == "1" else None
        ox, oy = (o[0], o[1]) if o else (0, 0)
        arr = g.find("Array") if g is not None else None
        way = [(num(p.get("x")) + ox, num(p.get("y")) + oy)
               for p in (arr.findall("mxPoint") if arr is not None else [])]
        pts = ([(s[0] + num(st["exitX"]) * s[2], s[1] + num(st["exitY"]) * s[3])] + way +
               [(t[0] + num(st["entryX"]) * t[2], t[1] + num(st["entryY"]) * t[3])])
        paths[eid] = pts
        segs = list(zip(pts, pts[1:]))
        ends = {c.get("source"), c.get("target")}
        anc = ancestors(c.get("source")) | ancestors(c.get("target"))
        for cid, r in shapes.items():
            if cid in anc:
                continue
            if cid in leaves or cid in ends or cid not in anc:
                if any(seg_hits_rect(a, b, r) for a, b in segs):
                    what = "its own end" if cid in ends else ("a container holding neither end" if cid in containers
                                                              else "a vertex")
                    report("E_EDGE_THROUGH", page, eid, f"runs through {what}: {cid}")
        for cid, r in bands.items():
            if any(seg_hits_rect(a, b, r) for a, b in segs):
                report("E_EDGE_TITLE", page, eid, f"crosses the title band of {cid}")
        for cid, r in labels.items():
            if any(seg_hits_rect(a, b, r) for a, b in segs):
                report("E_ICON_LABEL", page, eid, f"crosses the label of {cid}")
        for end, at, nxt, own, other in (("leaves", pts[0], pts[1], s, t), ("enters", pts[-1], pts[-2], t, s)):
            side = side_of(own, at)
            if side is None:
                report("E_ARROW_SIDE", page, eid, f"{end} {c.get('source' if end == 'leaves' else 'target')} "
                       "away from its border")
                continue
            nx, ny = route.DIRS[route.SIDE[side]]
            dx, dy = nxt[0] - at[0], nxt[1] - at[1]
            straight = abs(dx * ny - dy * nx) <= 1 and dx * nx + dy * ny > 0
            if faces_away(side, own, other):
                report("E_ARROW_SIDE", page, eid, f"{end} through the {side} side, which faces away from the other end")
            elif not straight or (end == "enters" and abs(dx) + abs(dy) < 12):
                report("E_ARROW_SIDE", page, eid, f"{end} its {side} side without a straight run of 12 px or more")
        total = path_length(pts)
        if c.get("value") and g is not None:
            off = g.find("mxPoint[@as='offset']")
            cx, cy = point_at(pts, (num(g.get("x")) + 1) / 2 * total)
            dx, dy = (num(off.get("x")), num(off.get("y"))) if off is not None else (0, 0)
            marks.append((eid, "label", edge_label_rect(cx + dx, cy + dy, c.get("value"))))
        for b in cells:
            bg = b.find("mxGeometry")
            if b.get("parent") == eid and "archBadge" in style_of(b) and bg is not None:
                off = bg.find("mxPoint[@as='offset']")
                cx, cy = point_at(pts, (num(bg.get("x")) + 1) / 2 * total)
                dx, dy = (num(off.get("x")), num(off.get("y"))) if off is not None else (0, 0)
                marks.append((eid, "badge", (cx + dx, cy + dy, num(bg.get("width")), num(bg.get("height")))))
    ids = sorted(paths)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if any(parallel_overlap(p, q, r, s) for p, q in zip(paths[a], paths[a][1:])
                   for r, s in zip(paths[b], paths[b][1:])):
                report("E_EDGE_OVERLAP", page, a, f"shares a line with {b} (keep parallel edges 16 px apart)")
    covered = list(leaves.items()) + [(f"{k} label", r) for k, r in labels.items()] + \
        [(f"{k} title", r) for k, r in bands.items()]
    for i, (eid, kind, r) in enumerate(marks):
        for cid, v in covered:
            if rects_overlap(r, v):
                report("E_LABEL_OVERLAP", page, eid, f"{kind} covers {cid}")
        for oid, okind, o in marks[i + 1:]:
            if rects_overlap(r, o):
                report("E_LABEL_OVERLAP", page, eid, f"{kind} covers the {okind} of {oid}")


def validate(path):
    findings = []

    def report(code, page, cell, msg):
        findings.append((code, page, cell, msg))

    try:
        tree = ET.parse(path)
    except (ET.ParseError, OSError) as e:
        return [("E_XML", "-", "-", str(e))], []
    top = tree.getroot()
    diagrams = top.findall("diagram") if top.tag == "mxfile" else []
    if not diagrams:
        return [("E_STRUCT", "-", "-", "root must be <mxfile> with at least one <diagram>")], []
    allowed, ids = catalog.allowed_names(), set()
    for d in diagrams:
        check_page(d, allowed, ids, report)
    return findings, [d.get("name") for d in diagrams]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    findings, pages = validate(sys.argv[1])
    for code, page, cell, msg in findings:
        print(f"{code} {page}/{cell}: {msg}")
    errors = sum(1 for f in findings if f[0].startswith("E_"))
    print(f"{'FAIL' if errors else 'OK'}: {len(pages)} pages ({', '.join(pages)}), {errors} errors, "
          f"{len(findings) - errors} warnings")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
