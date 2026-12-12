"""Layout helpers: boxes in rows, columns or grids inside containers; one draw.io page per view.

Children get geometry relative to their container, so nesting in the file matches nesting on screen.
Boxes without a cell id are layout-only groups: their children go to the nearest real container.
"""
import html
import textwrap
import xml.etree.ElementTree as ET

from route import TITLE, Router, label_rect, path_length, place_marks, text_size, title_rect

PAD, GAP = 36, 40
TOP = TITLE + 32  # room under a title band for an edge to leave an icon upwards
LABEL_W = 120
WRAP = 24  # edge label characters per line

EDGE_BASE = ("edgeStyle=none;rounded=1;html=1;endArrow=open;endFill=0;strokeWidth=2;fontSize=12;"
             "fontColor=#232F3E;labelBackgroundColor=#FFFFFF;")
EDGE_KINDS = {
    "request": ("strokeColor=#232F3E;", "request or data (solid)"),
    "async": ("strokeColor=#232F3E;dashed=1;", "async or telemetry (dashed)"),
    "control": ("strokeColor=#545B64;dashed=1;dashPattern=1 3;", "control, trust or config (dotted)"),
    "denied": ("strokeColor=#DD3522;dashed=1;", "denied by policy (red dashed)"),
}
BADGE = ("ellipse;html=1;fillColor=#000000;strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=12;"
         "align=center;verticalAlign=middle;archBadge=1;")
TITLE_STYLE = "text;html=1;fontSize=20;fontStyle=1;align=left;verticalAlign=middle;fontColor=#232F3E;archRole=title;"
TEXT = "text;html=1;fontSize=12;align=left;verticalAlign=middle;whiteSpace=wrap;fontColor=#232F3E;"
LEGEND = ("rounded=1;arcSize=4;html=1;whiteSpace=wrap;container=1;collapsible=0;verticalAlign=top;align=left;"
          "spacingLeft=10;fontStyle=1;fontSize=12;fillColor=#FFFFFF;strokeColor=#AAB7B8;archRole=legend;")


def box_style(stroke, fill="none", dashed=0, font=None):
    """A plain titled container (cluster, namespace, lane)."""
    return (f"rounded=1;arcSize=4;html=1;whiteSpace=wrap;container=1;collapsible=0;verticalAlign=top;align=left;"
            f"spacingLeft=10;fontStyle=1;fontSize=12;strokeColor={stroke};fillColor={fill};dashed={dashed};"
            f"fontColor={font or stroke};")


def edge_text(text):
    """Edge label value: wrapped to WRAP characters a line so it fits between shapes."""
    return "<br>".join(html.escape(ln) for ln in textwrap.wrap(str(text), WRAP)) or html.escape(str(text))


def label_room(texts):
    """Gap two shapes need for an edge between them: badge, label and arrowhead."""
    return max([GAP] + [int(text_size(edge_text(t))[0]) + 110 for t in texts])


def label(title, note=""):
    """Bold title, then the note; a list note gives one line per item."""
    lines = note if isinstance(note, list) else [note] if note else []
    return "<br>".join([f"<b>{html.escape(str(title))}</b>"] + [html.escape(str(x)) for x in lines])


class Box:
    """A cell (cid set) or a layout-only group (cid None). Leaves keep w, h; containers are sized from children."""

    def __init__(self, cid=None, style="", value="", w=0, h=0, children=None, dir="row", cols=0,
                 label_below=False, gap=GAP, min_w=0, center=True, vgap=None, top=TOP):
        self.cid, self.style, self.value = cid, style, value
        self.w, self.h = w, h
        self.children = [c for c in (children or []) if c is not None]
        self.dir, self.cols, self.label_below, self.gap, self.min_w = dir, cols, label_below, gap, min_w
        self.vgap = gap if vgap is None else vgap
        self.top = top
        self.center = center
        self.x = self.y = 0


def measure(b):
    if not b.children:
        if b.label_below:
            tw, th = text_size(b.value)
            b.sw, b.sh = max(b.w, LABEL_W, tw + 20), b.h + th + 10
        else:
            b.sw, b.sh = b.w, b.h
        return
    for c in b.children:
        measure(c)
    n = min(len(b.children), {"row": len(b.children), "col": 1}.get(b.dir, b.cols or 3))
    rows = [b.children[i:i + n] for i in range(0, len(b.children), n)]
    colw = [max(r[j].sw for r in rows if j < len(r)) for j in range(n)]
    rowh = [max(c.sh for c in r) for r in rows]
    x0, y0 = (PAD, b.top) if b.cid else (0, 0)
    y = y0
    for r, rh in zip(rows, rowh):
        x = x0
        for j, c in enumerate(r):
            c.x = x + ((colw[j] - c.w) // 2 if b.center else (c.sw - c.w) // 2)
            c.y = y
            x += colw[j] + b.gap
        y += rh + b.vgap
    cw = sum(colw) + b.gap * (n - 1)
    ch = sum(rowh) + b.vgap * (len(rows) - 1)
    if b.cid:
        b.w, b.h = max(cw + 2 * PAD, b.min_w), ch + b.top + PAD
    else:
        b.w, b.h = cw, ch
    b.sw, b.sh = b.w, b.h


class Page:
    """One diagram page. Collect edges first, then finish() lays out title, content and legend."""

    def __init__(self, view, title):
        self.view, self.title = view, title
        self.parent = {"0": None, "1": "0"}
        self.vertices, self.edges = [], []
        self.shapes = {}
        self._seen = set()

    def edge(self, src, dst, text="", kind="request", step=None, legend=""):
        key = (src, dst, text, kind)
        if src == dst or (key in self._seen and step is None):
            return
        self._seen.add(key)
        self.edges.append(dict(src=src, dst=dst, text=text, value=edge_text(text), kind=kind, step=step,
                               legend=legend))

    def _legend(self):
        rows = []
        for kind in [k for k in EDGE_KINDS if any(e["kind"] == k for e in self.edges)]:
            style, text = EDGE_KINDS[kind]
            rows.append(Box(children=[
                Box(f"{self.view}-legend-{kind}", f"line;html=1;strokeWidth=2;{style}", "", 50, 10),
                Box(f"{self.view}-legend-{kind}-text", TEXT, html.escape(text), 260, 24)], gap=12))
        for e in sorted((e for e in self.edges if e["step"]), key=lambda e: e["step"]):
            n = e["step"]
            rows.append(Box(children=[
                Box(f"{self.view}-legend-step{n}", BADGE.replace("archBadge=1;", "archLegend=1;"), str(n), 24, 24),
                Box(f"{self.view}-legend-step{n}-text", TEXT, html.escape(e["legend"] or e["text"]), 420, 24)],
                gap=12))
        return Box(f"{self.view}-legend", LEGEND, "Legend", children=rows, dir="col", gap=8, min_w=200, center=False,
                   top=TITLE)

    def finish(self, content):
        self._widen(content)
        title = Box(f"{self.view}-title", TITLE_STYLE, html.escape(self.title), 700, 40)
        page = Box(children=[title, content, self._legend()], dir="col", center=False)
        measure(page)
        self._emit(page, "1", 20, 20, 0, 0)
        order = sorted(self.edges, key=lambda e: (e["step"] is None, e["step"] or 0, self._span(e)))
        best = (0, [])
        for attempt in range(len(order)):
            router = Router(self.shapes)
            routes = [router.route(i, e["src"], e["dst"]) for i, e in enumerate(order)]
            failed = [e for e, r in zip(order, routes) if r is None]
            if attempt == 0 or len(failed) < best[0]:
                best = (len(failed), list(zip(order, routes)))
            if not failed:
                break
            order = failed + [e for e in order if e not in failed]  # rip up: route the stuck edges first
        for e, r in best[1]:
            e["points"] = r
        place_marks(self.shapes, self.edges)

    def _widen(self, b):
        """Make room for labels: a gap between two children that an edge joins fits that edge's label."""
        if not b.children:
            return {b.cid}
        inner = [self._widen(c) for c in b.children]
        texts = [e["text"] for e in self.edges
                 if sum(1 for ids in inner if e["src"] in ids or e["dst"] in ids) == 2]
        if texts:
            b.vgap = max(b.vgap, 70)
            if b.dir != "col":
                b.gap = max(b.gap, label_room(texts))
        return set().union({b.cid}, *inner)

    def _span(self, e):
        a, b = self.shapes[e["src"]]["rect"], self.shapes[e["dst"]]["rect"]
        return abs(a[0] - b[0]) + abs(a[1] - b[1])

    def _emit(self, b, parent, ox, oy, ax, ay):
        """ox, oy: offset inside the parent cell; ax, ay: the parent cell's page position."""
        if b.cid:
            x, y = ox + b.x, oy + b.y
            self.parent[b.cid] = parent
            self.vertices.append((b, parent, x, y))
            r = (ax + x, ay + y, b.w, b.h)
            container = bool(b.children) or "container=1" in b.style
            bodies = [r] + ([label_rect(r, b.value)] if b.label_below and b.value else [])
            self.shapes[b.cid] = dict(rect=r, bodies=bodies, container=container, parent=parent,
                                      titled=container and "verticalAlign=top" in b.style,
                                      band=title_rect(r, b.value, b.style), labelled=b.label_below)
            for c in b.children:
                self._emit(c, b.cid, 0, 0, r[0], r[1])
        else:
            for c in b.children:
                self._emit(c, parent, ox + b.x, oy + b.y, ax, ay)

    def _common_parent(self, a, b):
        chain, p = [], self.parent[a]
        while p:
            chain.append(p)
            p = self.parent[p]
        p = self.parent[b]
        while p not in chain:
            p = self.parent[p]
        return p if p != "0" else "1"

    def xml(self):
        diagram = ET.Element("diagram", id=self.view, name=self.view)
        model = ET.SubElement(diagram, "mxGraphModel", dx="1400", dy="900", grid="1", gridSize="10", guides="1",
                              tooltips="1", connect="1", arrows="1", fold="1", page="0", pageScale="1",
                              pageWidth="1600", pageHeight="1200", math="0", shadow="0")
        root = ET.SubElement(model, "root")
        ET.SubElement(root, "mxCell", id="0")
        ET.SubElement(root, "mxCell", id="1", parent="0")
        for b, parent, x, y in self.vertices:
            c = ET.SubElement(root, "mxCell", id=b.cid, value=b.value, style=b.style, vertex="1", parent=parent)
            ET.SubElement(c, "mxGeometry", x=str(x), y=str(y), width=str(b.w), height=str(b.h), **{"as": "geometry"})
        for i, e in enumerate(self.edges, 1):
            self._edge_xml(root, f"{self.view}-e{i}", e)
        return diagram

    def _edge_xml(self, root, eid, e):
        parent = self._common_parent(e["src"], e["dst"])
        pts = e.get("points")
        style = EDGE_BASE + EDGE_KINDS[e["kind"]][0]
        if pts:
            style += pin("exit", self.shapes[e["src"]]["rect"], pts[0])
            style += pin("entry", self.shapes[e["dst"]]["rect"], pts[-1])
        c = ET.SubElement(root, "mxCell", id=eid, value=e["value"], style=style + "archFlow=1;", edge="1",
                          parent=parent, source=e["src"], target=e["dst"])
        total = path_length(pts) if pts else 0
        dist, dx, dy = e.get("label", (total / 2, 0, 0))
        g = ET.SubElement(c, "mxGeometry", relative="1", **{"as": "geometry"})
        if pts:
            g.set("x", num(2 * dist / total - 1))
            g.set("y", "0")
            ox, oy = self.shapes[parent]["rect"][:2] if parent in self.shapes else (0, 0)
            arr = ET.SubElement(g, "Array", **{"as": "points"})
            for x, y in pts[1:-1]:
                ET.SubElement(arr, "mxPoint", x=num(x - ox), y=num(y - oy))
            ET.SubElement(g, "mxPoint", x=num(dx), y=num(dy), **{"as": "offset"})
        if e["step"]:
            bc = ET.SubElement(root, "mxCell", id=f"{eid}-step", value=str(e["step"]), style=BADGE,
                               vertex="1", connectable="0", parent=eid)
            bx = num(2 * e["badge"] / total - 1) if e.get("badge") else "-0.6"
            g = ET.SubElement(bc, "mxGeometry", x=bx, y="0", width="24", height="24", relative="1",
                              **{"as": "geometry"})
            ET.SubElement(g, "mxPoint", x="-12", y="-12", **{"as": "offset"})


def num(v):
    return f"{v:.6f}".rstrip("0").rstrip(".") or "0"


def pin(end, r, p):
    """exitX/exitY (or entryX/entryY) style for point p on the border of rect r."""
    return (f"{end}X={num((p[0] - r[0]) / r[2])};{end}Y={num((p[1] - r[1]) / r[3])};"
            f"{end}Dx=0;{end}Dy=0;{end}Perimeter=0;")


def write_file(pages, path):
    mxfile = ET.Element("mxfile", host="drawio", type="device")
    for p in pages:
        mxfile.append(p.xml())
    ET.indent(mxfile)
    with open(path, "w", encoding="utf-8") as f:
        f.write(ET.tostring(mxfile, encoding="unicode") + "\n")
