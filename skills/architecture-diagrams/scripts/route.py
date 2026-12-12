"""Edge routing for a laid-out page, and the geometry validate.py checks it with.

Every edge gets pinned ports (exitX/entryX) and explicit waypoints, drawn with edgeStyle=none, so the
path stored in the file is the path draw.io draws. Routes are orthogonal, found by A* on a sparse grid:
they keep CLEAR px off every shape and icon label, never cross a container's title band, enter only
containers that hold one of their ends, keep LANE px from parallel edges, and leave and enter through
sides that face the other end. Labels and step badges are then placed where they cover nothing.
"""
import heapq
import html
import math
import re
from bisect import bisect_left, bisect_right

TITLE = 34          # container title band height (layout.py lays children out below it)
CLEAR = 10          # edge to shape clearance
TEXT_CLEAR = 4      # edge to icon label text clearance
LANE = 16           # minimum distance between parallel edge segments
STUB = 20           # straight run out of a port and into an arrowhead
BADGE = 24
BEND, CROSS, SOFT = 40, 60, 6
HUG, HUG_W = 4, 24  # cost a px for running within HUG_W px of a container border it may cross
CHAR_W, LINE_H = 7.0, 15
DIRS = [(0, -1), (1, 0), (0, 1), (-1, 0)]  # N E S W
SIDE = {"N": 0, "E": 1, "S": 2, "W": 3}


# ---- geometry shared with validate.py ------------------------------------------------------------

def text_size(value):
    """Width and height of an html label: one line per <br>, bold lines a little wider."""
    lines = [ln for ln in re.split(r"<br\s*/?>", value or "") if ln.strip()] or [""]
    w = 0.0
    for ln in lines:
        plain = html.unescape(re.sub(r"<[^>]+>", "", ln))
        w = max(w, len(plain) * CHAR_W * (1.1 if "<b>" in ln else 1.0))
    return w, len(lines) * LINE_H


def title_rect(box, value, style=""):
    """A container's title band: the top TITLE px, from the left edge to the end of its title text."""
    m = re.search(r"spacingLeft=(\d+)", style or "")
    tw, _ = text_size(value)
    return (box[0], box[1], min(box[2], (int(m.group(1)) if m else 0) + tw + 16), TITLE)


def label_rect(icon, value):
    """Where draw.io puts an icon's label: centred under the icon (verticalLabelPosition=bottom)."""
    x, y, w, h = icon
    tw, th = text_size(value)
    return (x + w / 2 - tw / 2 - 2, y + h + 2, tw + 4, th + 2)


def edge_label_rect(cx, cy, value):
    tw, th = text_size(value)
    return (cx - tw / 2 - 3, cy - th / 2 - 2, tw + 6, th + 4)


def inflate(r, d):
    return (r[0] - d, r[1] - d, r[2] + 2 * d, r[3] + 2 * d)


def rects_overlap(a, b, eps=0.5):
    return (a[0] + eps < b[0] + b[2] and b[0] + eps < a[0] + a[2] and
            a[1] + eps < b[1] + b[3] and b[1] + eps < a[1] + a[3])


def seg_hits_rect(p, q, r, eps=0.5):
    """True when segment p-q passes through the open interior of rect r (Liang-Barsky clip)."""
    x0, y0, x1, y1 = r[0] + eps, r[1] + eps, r[0] + r[2] - eps, r[1] + r[3] - eps
    if x0 >= x1 or y0 >= y1:
        return False
    dx, dy = q[0] - p[0], q[1] - p[1]
    t0, t1 = 0.0, 1.0
    for pp, qq in ((-dx, p[0] - x0), (dx, x1 - p[0]), (-dy, p[1] - y0), (dy, y1 - p[1])):
        if pp == 0:
            if qq <= 0:
                return False
        else:
            t = qq / pp
            if pp < 0:
                t0 = max(t0, t)
            else:
                t1 = min(t1, t)
    return t1 - t0 > 1e-9


def path_length(pts):
    return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))


def point_at(pts, dist):
    """Point at distance `dist` along a polyline."""
    for a, b in zip(pts, pts[1:]):
        seg = math.dist(a, b)
        if dist <= seg or b is pts[-1]:
            f = 0 if seg == 0 else min(dist / seg, 1)
            return a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
        dist -= seg
    return pts[-1]


def side_of(r, p, eps=1.0):
    """Which side of rect r point p lies on (N/E/S/W), or None when it is not on the border."""
    x, y, w, h = r
    if abs(p[1] - y) <= eps and x - eps <= p[0] <= x + w + eps:
        return "N"
    if abs(p[1] - (y + h)) <= eps and x - eps <= p[0] <= x + w + eps:
        return "S"
    if abs(p[0] - x) <= eps and y - eps <= p[1] <= y + h + eps:
        return "W"
    if abs(p[0] - (x + w)) <= eps and y - eps <= p[1] <= y + h + eps:
        return "E"
    return None


def faces_away(side, own, other):
    """True when rect `other` lies wholly behind `side` of rect `own`: an arrow through that side would
    leave or enter from the far side (the top of a box whose source sits entirely below it)."""
    ox, oy, ow, oh = own
    x, y, w, h = other
    return {"N": y >= oy + oh, "S": y + h <= oy, "W": x >= ox + ow, "E": x + w <= ox}[side]


def parallel_overlap(a, b, c, d, lane=LANE):
    """True when axis-parallel segments a-b and c-d run side by side closer than `lane` for over 1 px."""
    if a[1] == b[1] and c[1] == d[1]:
        if abs(a[1] - c[1]) >= lane - 0.5:
            return False
        lo, hi = max(min(a[0], b[0]), min(c[0], d[0])), min(max(a[0], b[0]), max(c[0], d[0]))
        return hi - lo > 1
    if a[0] == b[0] and c[0] == d[0]:
        if abs(a[0] - c[0]) >= lane - 0.5:
            return False
        lo, hi = max(min(a[1], b[1]), min(c[1], d[1])), min(max(a[1], b[1]), max(c[1], d[1]))
        return hi - lo > 1
    return False


# ---- router ---------------------------------------------------------------------------------------

def _rect_ranges(vals, lo, hi):
    """Index ranges of grid lines strictly inside (lo, hi) and inside [lo, hi]."""
    return (bisect_right(vals, lo + 1e-6), bisect_left(vals, hi - 1e-6) - 1,
            bisect_left(vals, lo - 1e-6), bisect_right(vals, hi + 1e-6) - 1)


class Router:
    """Routes a page's edges. `shapes`: cid -> dict(rect, bodies, container, titled, parent)."""

    def __init__(self, shapes):
        self.shapes = shapes
        self.segs = []                 # (edge key, p, q) of edges routed so far
        self.used = set()              # (cid, side, offset) ports already taken
        xs = [s["rect"][0] for s in shapes.values()] + [s["rect"][0] + s["rect"][2] for s in shapes.values()]
        ys = [s["rect"][1] for s in shapes.values()] + [s["rect"][1] + s["rect"][3] for s in shapes.values()]
        self.bounds = (min(xs) - 60, min(ys) - 60, max(xs) + 60, max(ys) + 60)

    def ancestors(self, cid):
        out, p = set(), self.shapes[cid]["parent"]
        while p in self.shapes:
            out.add(p)
            p = self.shapes[p]["parent"]
        return out

    def obstacles(self, src, dst, strict):
        anc = self.ancestors(src) | self.ancestors(dst)
        hard, soft = [], []
        for cid, s in self.shapes.items():
            if s["container"]:
                x, y, w, h = s["rect"]
                if s["titled"]:
                    hard.append((inflate(s["band"], 2), cid))
                if cid not in anc:
                    (hard if strict or cid in (src, dst) else soft).append((inflate(s["rect"], CLEAR), cid))
                else:
                    c = HUG_W
                    soft += [((x - c, y - c, 2 * c, h + 2 * c), "hug"), ((x + w - c, y - c, 2 * c, h + 2 * c), "hug"),
                             ((x - c, y + h - c, w + 2 * c, 2 * c), "hug"), ((x - c, y - c, w + 2 * c, 2 * c), "hug")]
            else:
                hard += [(inflate(b, CLEAR if i == 0 else TEXT_CLEAR), cid) for i, b in enumerate(s["bodies"])]
        return hard, soft

    def ports(self, cid, other, hard):
        """Candidate (side, port, stub end, cost) on shape cid toward shape `other`."""
        s = self.shapes[cid]
        x, y, w, h = s["rect"]
        o = self.shapes[other]["rect"]
        out = []
        for side, k in SIDE.items():
            if faces_away(side, s["rect"], o):
                continue
            if side == "N" and s["titled"]:
                continue
            if side == "S" and s["labelled"]:
                continue
            nx, ny = DIRS[k]
            inset = 8 if s["container"] or max(w, h) > 60 else 3
            if side in "NS":
                lo, hi = x + inset, x + w - inset
            else:
                lo, hi = y + inset + (TITLE if s["titled"] else 0), y + h - inset
            mid = (lo + hi) / 2
            dx = o[0] + o[2] / 2 - (x + w / 2)
            dy = o[1] + o[3] / 2 - (y + h / 2)
            norm = math.hypot(dx, dy) or 1
            side_cost = 30 * (1 - (nx * dx + ny * dy) / norm)
            slots = int(max(hi - lo, 0) // LANE) + 1
            first = mid - (slots - 1) * LANE / 2
            for t in sorted((round(first + k * LANE, 1) for k in range(slots)), key=lambda t: abs(t - mid)):
                n = round(abs(t - mid) / LANE)
                if (cid, side, t) in self.used:
                    continue
                p = (t, y if side == "N" else y + h) if side in "NS" else (x if side == "W" else x + w, t)
                q = (p[0] + nx * STUB, p[1] + ny * STUB)
                if any(oc != cid and seg_hits_rect(p, q, r) for r, oc in hard):
                    continue
                if any(_inside(q, r) for r, _ in hard):
                    continue
                if any(parallel_overlap(p, q, a, b) for _, a, b in self.segs):
                    continue
                out.append((side, p, q, side_cost + 0.5 * abs(t - mid) + 10 * abs(n)))
        return out

    def route(self, key, src, dst):
        for strict in (True, False):
            hard, soft = self.obstacles(src, dst, strict)
            starts, goals = self.ports(src, dst, hard), self.ports(dst, src, hard)
            if not starts or not goals:
                continue
            path = self._search(hard, soft, starts, goals)
            if path:
                pts, s_port, t_port = path
                for cid, (side, p, _, _) in ((src, s_port), (dst, t_port)):
                    self.used.add((cid, side, round(p[0] if side in "NS" else p[1], 1)))
                self.segs += [(key, a, b) for a, b in zip(pts, pts[1:])]
                return pts
        return None

    def _search(self, hard, soft, starts, goals):
        xs, ys = set(), set()
        for r, _ in hard + soft:
            xs.update((r[0], r[0] + r[2]))
            ys.update((r[1], r[1] + r[3]))
        for _, p, q, _ in starts + goals:
            xs.update((p[0], q[0]))
            ys.update((p[1], q[1]))
        for _, a, b in self.segs:
            for v, vals in ((a[0], xs), (a[1], ys), (b[0], xs), (b[1], ys)):
                vals.update((v - 2 * LANE, v - LANE, v, v + LANE, v + 2 * LANE))
        x0, y0, x1, y1 = self.bounds
        xs.update((x0, x1))
        ys.update((y0, y1))
        xs = sorted({round(v, 1) for v in xs if x0 <= v <= x1})
        ys = sorted({round(v, 1) for v in ys if y0 <= v <= y1})
        xs = sorted(set(xs) | {round((a + b) / 2, 1) for a, b in zip(xs, xs[1:]) if b - a > 2 * LANE})
        ys = sorted(set(ys) | {round((a + b) / 2, 1) for a, b in zip(ys, ys[1:]) if b - a > 2 * LANE})
        nx, ny = len(xs), len(ys)
        node_bad = bytearray(nx * ny)
        h_bad = bytearray(nx * ny)    # move (i, j) -> (i + 1, j)
        v_bad = bytearray(nx * ny)    # move (i, j) -> (i, j + 1)
        h_soft = [0.0] * (nx * ny)
        v_soft = [0.0] * (nx * ny)
        for rects, hardness in ((hard, True), (soft, False)):
            for (rx, ry, rw, rh), tag in rects:
                rate = HUG if tag == "hug" else SOFT
                ix0, ix1, cx0, cx1 = _rect_ranges(xs, rx, rx + rw)
                iy0, iy1, cy0, cy1 = _rect_ranges(ys, ry, ry + rh)
                for j in range(iy0, iy1 + 1):
                    row = j * nx
                    for i in range(cx0, cx1):
                        if hardness:
                            h_bad[row + i] = 1
                        else:
                            h_soft[row + i] += rate * (xs[i + 1] - xs[i])
                    if hardness:
                        for i in range(ix0, ix1 + 1):
                            node_bad[row + i] = 1
                for i in range(ix0, ix1 + 1):
                    for j in range(cy0, cy1):
                        if hardness:
                            v_bad[j * nx + i] = 1
                        else:
                            v_soft[j * nx + i] += rate * (ys[j + 1] - ys[j])
        cross_h = bytearray(nx * ny)  # node lies on an existing horizontal segment
        cross_v = bytearray(nx * ny)
        for _, a, b in self.segs:
            if a[1] == b[1]:
                lo, hi = sorted((a[0], b[0]))
                j0, j1 = bisect_left(ys, a[1] - LANE + 0.5), bisect_right(ys, a[1] + LANE - 0.5) - 1
                for j in range(j0, j1 + 1):
                    for i in range(nx - 1):
                        if xs[i] < hi - 0.5 and xs[i + 1] > lo + 0.5:
                            h_bad[j * nx + i] = 1
                j = bisect_left(ys, a[1])
                if j < ny and ys[j] == round(a[1], 1):
                    for i in range(nx):
                        if lo < xs[i] < hi:
                            cross_h[j * nx + i] = 1
            elif a[0] == b[0]:
                lo, hi = sorted((a[1], b[1]))
                i0, i1 = bisect_left(xs, a[0] - LANE + 0.5), bisect_right(xs, a[0] + LANE - 0.5) - 1
                for i in range(i0, i1 + 1):
                    for j in range(ny - 1):
                        if ys[j] < hi - 0.5 and ys[j + 1] > lo + 0.5:
                            v_bad[j * nx + i] = 1
                i = bisect_left(xs, a[0])
                if i < nx and xs[i] == round(a[0], 1):
                    for j in range(ny):
                        if lo < ys[j] < hi:
                            cross_v[j * nx + i] = 1

        xi = {v: i for i, v in enumerate(xs)}
        yi = {v: j for j, v in enumerate(ys)}

        def node(p):
            return yi[round(p[1], 1)] * nx + xi[round(p[0], 1)]

        goal_at = {}
        for g in goals:
            n = node(g[2])
            if not node_bad[n]:
                goal_at.setdefault(n, []).append(g)
        goal_pts = [g[2] for gs in goal_at.values() for g in gs]
        if not goal_at:
            return None

        def heur(n):
            px, py = xs[n % nx], ys[n // nx]
            return min(abs(px - gx) + abs(py - gy) for gx, gy in goal_pts)

        best, prev, heap = {}, {}, []
        for s in starts:
            n = node(s[2])
            if node_bad[n]:
                continue
            st = n * 4 + SIDE[s[0]]
            g = STUB + s[3]
            if g < best.get(st, math.inf):
                best[st], prev[st] = g, ("start", s)
                heapq.heappush(heap, (g + heur(n), g, st))
        done = None
        while heap:
            f, g, st = heapq.heappop(heap)
            if st < 0:
                done = st
                break
            if g > best.get(st, math.inf):
                continue
            n, d = divmod(st, 4)
            for goal in goal_at.get(n, ()):
                need = (SIDE[goal[0]] + 2) % 4
                if d == (need + 2) % 4:
                    continue
                total = g + STUB + goal[3] + (0 if d == need else BEND)
                gid = -1 - goals.index(goal)
                if total < best.get(gid, math.inf):
                    best[gid], prev[gid] = total, ("goal", st, goal)
                    heapq.heappush(heap, (total, total, gid))
            i, j = n % nx, n // nx
            for nd, (ddx, ddy) in enumerate(DIRS):
                if nd == (d + 2) % 4:
                    continue
                ni, nj = i + ddx, j + ddy
                if not (0 <= ni < nx and 0 <= nj < ny):
                    continue
                m = nj * nx + ni
                if node_bad[m]:
                    continue
                if ddx:
                    k = j * nx + min(i, ni)
                    if h_bad[k]:
                        continue
                    cost = abs(xs[ni] - xs[i]) + h_soft[k] + (CROSS if cross_v[m] else 0)
                else:
                    k = min(j, nj) * nx + i
                    if v_bad[k]:
                        continue
                    cost = abs(ys[nj] - ys[j]) + v_soft[k] + (CROSS if cross_h[m] else 0)
                if nd != d:
                    cost += BEND
                ns = m * 4 + nd
                ng = g + cost
                if ng < best.get(ns, math.inf):
                    best[ns], prev[ns] = ng, ("step", st)
                    heapq.heappush(heap, (ng + heur(m), ng, ns))
        if done is None:
            return None
        _, st, goal = prev[done]
        pts = [goal[1], goal[2]]
        while True:
            n = st // 4
            pts.append((xs[n % nx], ys[n // nx]))
            kind, *rest = prev[st]
            if kind == "start":
                start = rest[0]
                pts += [start[1]]
                break
            st = rest[0]
        pts.reverse()
        return _simplify(pts), start, goal


def _inside(p, r):
    return r[0] + 1e-6 < p[0] < r[0] + r[2] - 1e-6 and r[1] + 1e-6 < p[1] < r[1] + r[3] - 1e-6


def _simplify(pts):
    out = []
    for p in pts:
        p = (round(p[0], 1), round(p[1], 1))
        if out and p == out[-1]:
            continue
        if len(out) >= 2 and (out[-2][0] == out[-1][0] == p[0] or out[-2][1] == out[-1][1] == p[1]):
            out[-1] = p
        else:
            out.append(p)
    return out


# ---- labels and badges ----------------------------------------------------------------------------

def place_marks(shapes, edges):
    """Set e['badge'] (distance from the source) and e['label'] ((distance, dx, dy)) for routed edges.

    Badges sit on their edge just past the source; labels on the clearest stretch of their own edge,
    on the line when it is free of other edges, else beside it. Nothing may cover a shape, an icon
    label, a title band, another label or another badge.
    """
    blocks = []
    for s in shapes.values():
        if s["container"]:
            if s["titled"]:
                blocks.append(s["band"])
        else:
            blocks += s["bodies"]
    borders = [s["rect"] for s in shapes.values() if s["container"]]
    placed = []

    def free(r, own=None, lines=True):
        if any(rects_overlap(r, b, eps=-2) for b in blocks + placed):
            return False
        if lines:
            for e in edges:
                if e is not own and e.get("points"):
                    if any(seg_hits_rect(a, b, r, eps=-2) for a, b in zip(e["points"], e["points"][1:])):
                        return False
        return True

    for e in edges:
        if not e.get("points") or not e["step"]:
            continue
        total = path_length(e["points"])
        d = BADGE / 2 + 3
        while d < total - STUB:
            cx, cy = point_at(e["points"], d)
            r = (cx - BADGE / 2, cy - BADGE / 2, BADGE, BADGE)
            if free(r, own=e):
                e["badge"] = d
                placed.append(r)
                break
            d += 2
    for e in edges:
        if not e.get("points") or not e["value"]:
            continue
        tw, th = text_size(e["value"])
        best = None
        pts = e["points"]
        run = 0.0
        for a, b in zip(pts, pts[1:]):
            seg = math.dist(a, b)
            horiz = a[1] == b[1]
            along = (tw + 6) if horiz else (th + 4)
            ux, uy = ((b[0] - a[0]) / seg, (b[1] - a[1]) / seg) if seg else (0, 0)
            offsets = [(0, 0, 0)]
            if horiz:
                offsets += [(0, -(th / 2 + 6), 40), (0, th / 2 + 6, 40)]
            else:
                offsets += [(tw / 2 + 8, 0, 40), (-(tw / 2 + 8), 0, 40)]
            t = 4.0
            while t <= seg - 4:
                cx, cy = a[0] + ux * t, a[1] + uy * t
                for ox, oy, pen in offsets:
                    if pen == 0 and not (along / 2 + 2 <= t <= seg - along / 2 - 2):
                        continue
                    r = edge_label_rect(cx + ox, cy + oy, e["value"])
                    if not free(r, own=e if pen == 0 else None):
                        continue
                    score = pen + abs(t - seg / 2) * 0.2 - seg * 0.05
                    score += 15 * sum(1 for c in borders if _cuts_border(r, c))
                    if best is None or score < best[0]:
                        best = (score, run + t, ox, oy, r)
                t += 6
            run += seg
        if best:
            e["label"] = best[1:4]
            placed.append(best[4])


def _cuts_border(r, c):
    return rects_overlap(r, c, 0) and not (c[0] < r[0] and c[1] < r[1] and r[0] + r[2] < c[0] + c[2]
                                            and r[1] + r[3] < c[1] + c[3])
