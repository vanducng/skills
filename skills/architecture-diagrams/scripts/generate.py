#!/usr/bin/env python3
"""Turn an architecture model (YAML or JSON) into one multi-page .drawio file.

usage: generate.py model.yaml -o out.drawio
Pages: overview, network, data, workloads, delivery, observability, identity; a page is made only
when the model has content for it. Schema: references/model-schema.md.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalog  # noqa: E402
from layout import Box, Page, box_style, label, label_room, write_file  # noqa: E402

TYPES = catalog.load()["types"]
VIEWS = ["overview", "network", "data", "workloads", "delivery", "observability", "identity"]
TIERS = {"actor", "edge", "compute", "data", "external", "network", "security", "ops", "delivery"}
OVERVIEW_TIERS = ["actor", "edge", "compute", "data", "external"]
FLOW_KINDS = {"request", "async", "control", "denied"}
KIND_ORDER = ["ing", "svc", "deploy", "sts", "ds", "job", "cronjob", "pod", "hpa", "cm", "secret", "pvc", "pv",
              "sa", "role", "rb", "c_role", "crb", "ep", "quota", "crd", "node", "ns", "netpol"]
MAX_NODES = 20

ICON = ("sketch=0;outlineConnect=0;dashed=0;html=1;aspect=fixed;pointerEvents=1;verticalLabelPosition=bottom;"
        "verticalAlign=top;align=center;fontSize=12;fontColor=#232F3E;")
GROUP = ("outlineConnect=0;gradientColor=none;html=1;whiteSpace=wrap;fontSize=12;fontStyle=0;container=1;"
         "pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.group;verticalAlign=top;align=left;"
         "spacingLeft=30;")
GROUPS = {
    "cloud": "grIcon=mxgraph.aws4.group_aws_cloud_alt;strokeColor=#232F3E;fillColor=none;fontColor=#232F3E;dashed=0;",
    "account": "grIcon=mxgraph.aws4.group_account;strokeColor=#CD2264;fillColor=none;fontColor=#CD2264;dashed=0;",
    "region": "grIcon=mxgraph.aws4.group_region;strokeColor=#00A4A6;fillColor=none;fontColor=#147EBA;dashed=1;",
    "vpc": "grIcon=mxgraph.aws4.group_vpc2;strokeColor=#8C4FFF;fillColor=none;fontColor=#8C4FFF;dashed=0;",
    "az": "grIcon=mxgraph.aws4.group_availability_zone;strokeColor=#147EBA;fillColor=none;fontColor=#147EBA;dashed=1;",
    "public": ("grIcon=mxgraph.aws4.group_security_group;grStroke=0;strokeColor=#7AA116;fillColor=#F2F6E8;"
               "fontColor=#248814;dashed=0;"),
    "private": ("grIcon=mxgraph.aws4.group_security_group;grStroke=0;strokeColor=#00A4A6;fillColor=#E6F6F7;"
                "fontColor=#147EBA;dashed=0;"),
    "sg": "grIcon=mxgraph.aws4.group_security_group;strokeColor=#DD3522;fillColor=none;fontColor=#DD3522;dashed=0;",
}
CLUSTER = box_style("#ED7100")
NAMESPACE = box_style("#326CE5", "#F5F8FE", dashed=1)
NS_LEAF = (box_style("#326CE5", "#F5F8FE", dashed=1).replace("container=1;", "")
           .replace("verticalAlign=top;align=left;", "verticalAlign=middle;align=center;"))
LANE = box_style("#545B64", "#F8F8F8", font="#232F3E")


class ModelError(Exception):
    pass


def need(d, key, where):
    if not d.get(key):
        raise ModelError(f"{where}: missing '{key}'")
    return d[key]


def icon(view, ref, typ, title, note=""):
    if typ not in TYPES:
        near = [t for t in TYPES if t.split(".")[-1] in typ or typ.split(".")[-1] in t]
        raise ModelError(f"unknown type {typ!r}" + (f"; did you mean {', '.join(near[:5])}?" if near else
                                                   "; see references/shapes.json"))
    t = TYPES[typ]
    if "res" in t:
        s = (f"shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.{t['res']};fillColor={t['fill']};"
             "strokeColor=#ffffff;")
    elif "shape" in t:
        s = f"shape=mxgraph.aws4.{t['shape']};fillColor={t['fill']};strokeColor=none;"
    else:
        s = f"shape=mxgraph.kubernetes.icon2;prIcon={t['k8s']};fillColor={t['fill']};strokeColor=#ffffff;"
    return Box(f"{view}-{ref}", ICON + s, label(title, note), t["w"], t["h"], label_below=True)


def group(cid, kind, value, children, **kw):
    return Box(cid, GROUP + GROUPS[kind], value, 200, 90, children, **kw)


def col(children, center=True):
    children = [c for c in children if c is not None]
    return Box(children=children, dir="col", center=center) if children else None


class Model:
    def __init__(self, d):
        if not isinstance(d, dict):
            raise ModelError("the model must be a mapping")
        self.d = d
        self.system = need(d, "system", "model")
        self.env = d.get("env", "")
        self.nodes, self.workloads, self.clusters, self.subnets, self.vpcs = {}, {}, {}, {}, {}
        seen = set()

        def claim(i, what):
            if not isinstance(i, str) or not i:
                raise ModelError(f"{what}: every item needs a string 'id'")
            if i in seen:
                raise ModelError(f"duplicate id {i!r} ({what})")
            seen.add(i)

        vpcs = d.get("vpcs") or ([d["vpc"]] if d.get("vpc") else [])
        for v in vpcs:
            v.setdefault("id", "vpc")
            claim(v["id"], "vpc")
            need(v, "cidr", f"vpc {v['id']}")
            need(v, "azs", f"vpc {v['id']}")
            self.vpcs[v["id"]] = v
        for s in d.get("subnets", []):
            claim(s.get("id"), "subnet")
            s.setdefault("vpc", next(iter(self.vpcs), None))
            if s["vpc"] not in self.vpcs:
                raise ModelError(f"subnet {s['id']}: no vpc {s['vpc']!r}")
            if s.get("kind") not in ("public", "private"):
                raise ModelError(f"subnet {s['id']}: kind must be public or private")
            need(s, "cidr", f"subnet {s['id']}")
            if s.get("az") not in self.vpcs[s["vpc"]]["azs"]:
                raise ModelError(f"subnet {s['id']}: az {s.get('az')!r} is not in its vpc's azs")
            self.subnets[s["id"]] = s
        for n in d.get("nodes", []):
            claim(n.get("id"), "node")
            icon("x", n["id"], need(n, "type", f"node {n['id']}"), "")
            if n.get("tier", TYPES[n["type"]]["tier"]) not in TIERS:
                raise ModelError(f"node {n['id']}: tier must be one of {sorted(TIERS)}")
            self.nodes[n["id"]] = n
        for c in d.get("clusters", []):
            claim(c.get("id"), "cluster")
            self.clusters[c["id"]] = c
            for sid in c.get("subnets", []):
                if sid not in self.subnets:
                    raise ModelError(f"cluster {c['id']}: no subnet {sid!r}")
            for ns in c.get("namespaces", []):
                need(ns, "id", f"namespace in cluster {c['id']}")
                for w in ns.get("workloads", []):
                    claim(w.get("id"), "workload")
                    icon("x", w["id"], "k8s." + str(need(w, "kind", f"workload {w['id']}")), "")
                    w["ns"], w["cluster"] = ns["id"], c["id"]
                    self.workloads[w["id"]] = w
        refs = set(self.nodes) | set(self.workloads) | set(self.clusters)
        for n in self.nodes.values():
            where = n.get("in")
            if where and where not in self.subnets and where not in self.vpcs and where not in ("vpc", "region"):
                raise ModelError(f"node {n['id']}: 'in' must be a subnet id, a vpc id or 'region', got {where!r}")
            if where == "vpc":
                n["in"] = next(iter(self.vpcs), None)
            for key in ("kms", "backup"):
                if n.get(key) and n[key] not in self.nodes:
                    raise ModelError(f"node {n['id']}: {key} {n[key]!r} is not a node id")
        self.flows = d.get("flows", [])
        steps = []
        for f in self.flows:
            for end in ("from", "to"):
                if f.get(end) not in refs:
                    raise ModelError(f"flow {f.get('from')}->{f.get('to')}: {end} {f.get(end)!r} is not a node, "
                                     "workload or cluster id")
            if not f.get("label"):
                raise ModelError(f"flow {f['from']}->{f['to']}: every flow needs a label (protocol and port)")
            if f.setdefault("kind", "request") not in FLOW_KINDS:
                raise ModelError(f"flow {f['from']}->{f['to']}: kind must be one of {sorted(FLOW_KINDS)}")
            if f.get("step") is not None:
                steps.append(f["step"])
        if sorted(steps) != list(range(1, len(steps) + 1)):
            raise ModelError(f"flow steps must run 1..n with no gap or repeat, got {sorted(steps)}")

    def title(self, view):
        return " · ".join(x for x in (self.system, view, self.env) if x)

    def name(self, ref):
        item = self.nodes.get(ref) or self.workloads.get(ref) or self.clusters.get(ref) or {}
        return item.get("label", ref)

    def tier(self, n):
        return n.get("tier", TYPES[n["type"]]["tier"])

    def node_icon(self, view, n):
        return icon(view, n["id"], n["type"], n.get("label", n["id"]), n.get("note", ""))

    def workload_icon(self, view, w, note=None):
        return icon(view, w["id"], "k8s." + w["kind"], w.get("label", w["id"]),
                    w.get("note", "") if note is None else note)


def draw_flows(m, page, on, steps=False, keep=lambda f: True):
    view = page.view.split("-")[0]
    for f in m.flows:
        if f.get("views") and view not in f["views"] or not keep(f):
            continue
        a, b = on.get(f["from"]), on.get(f["to"])
        if a and b:
            page.edge(a, b, f["label"], f["kind"], f.get("step") if steps else None,
                      legend=f"{m.name(f['from'])} → {m.name(f['to'])}: {f['label']}")


def overview(m):
    page, on = Page("overview", m.title("overview")), {}
    cols = {t: [] for t in OVERVIEW_TIERS}
    for n in m.nodes.values():
        if m.tier(n) in cols:
            b = m.node_icon("overview", n)
            cols[m.tier(n)].append(b)
            on[n["id"]] = b.cid
    for c in m.clusters.values():
        boxes = []
        for ns in c.get("namespaces", []):
            cid = f"overview-ns-{c['id']}-{ns['id']}"
            ws = ns.get("workloads", [])
            boxes.append(Box(cid, NS_LEAF, label(ns["id"], f"{len(ws)} workloads"), 150, 56))
            on.update({w["id"]: cid for w in ws})
        cb = Box(f"overview-{c['id']}", CLUSTER, label(f"EKS {c.get('label', c['id'])}", c.get("note", "")),
                 200, 90, boxes, dir="grid", cols=2)
        on[c["id"]] = cb.cid
        cols["compute"].append(cb)
    if not on:
        return None
    draw_flows(m, page, on, steps=True)
    want = {f["step"] for f in m.flows if f.get("step") and "overview" in f.get("views", ["overview"])}
    missing = sorted(want - {e["step"] for e in page.edges if e["step"]})
    if missing:
        raise ModelError(f"steps {missing} cannot be drawn on the overview: both ends must be an actor, edge, "
                         "compute, data or external node, a cluster or a workload")
    page.finish(Box(children=[col(v) for v in cols.values()]))
    return page


def network(m):
    if not m.vpcs:
        return None
    page, on = Page("network", m.title("network")), {}

    def placed(where):
        out = []
        for n in m.nodes.values():
            if n.get("in") == where:
                b = m.node_icon("network", n)
                on[n["id"]] = b.cid
                out.append(b)
        return out

    def subnet_box(s):
        kids, sgs = [], {}
        for n in m.nodes.values():
            if n.get("in") == s["id"]:
                b = m.node_icon("network", n)
                on[n["id"]] = b.cid
                (sgs.setdefault(n["sg"], []) if n.get("sg") else kids).append(b)
        for c in m.clusters.values():
            if s["id"] in c.get("subnets", []):
                b = icon("network", f"{c['id']}-{s['id']}", "aws.eks", f"{c.get('label', c['id'])} nodes",
                         f"API: {c['endpoint']}" if c.get("endpoint") else "")
                on.setdefault(c["id"], b.cid)
                kids.append(b)
        kids += [group(f"network-sg-{sg}-{s['id']}", "sg", label(sg), members, dir="grid", cols=2)
                 for sg, members in sgs.items()]
        return group(f"network-{s['id']}", s["kind"], label(s.get("label", s["id"]), s["cidr"]), kids,
                     dir="grid", cols=3)

    vpc_boxes = []
    for v in m.vpcs.values():
        azs = []
        for az in v["azs"]:
            subnets = sorted((s for s in m.subnets.values() if s["vpc"] == v["id"] and s["az"] == az),
                             key=lambda s: s["kind"] != "public")
            azs.append(group(f"network-az-{v['id']}-{az}", "az", label(az), [subnet_box(s) for s in subnets]))
        vpc_boxes.append(group(f"network-{v['id']}", "vpc", label(v.get("label", v["id"]), v["cidr"]),
                               [col(placed(v["id"])), col(azs, center=False)]))
    region = group("network-region", "region", label(f"Region {m.d.get('region', '')}".strip()),
                   [col(vpc_boxes), col(placed("region"))])
    if m.d.get("account"):
        region = group("network-account", "account", label(m.d["account"]), [region])
    cloud = group("network-cloud", "cloud", label("AWS Cloud"), [region])
    for c in m.clusters.values():
        for ns in c.get("namespaces", []):
            for w in ns.get("workloads", []):
                if c["id"] in on:
                    on[w["id"]] = on[c["id"]]
    inside = {n["id"] for n in m.nodes.values() if n.get("in") in m.subnets or n.get("in") in m.vpcs}
    kube = set(m.workloads) | set(m.clusters)

    def keep(f):
        """Network flows: those the model puts here, and workload traffic to something inside the VPC."""
        if f.get("views"):
            return "network" in f["views"]
        return not (f["from"] in kube and f["to"] not in inside or f["to"] in kube and f["from"] not in inside)

    flows = [f for f in m.flows if keep(f)]
    outside = []
    for n in m.nodes.values():
        if not n.get("in") and any(f["from"] == n["id"] and f["to"] in on or f["to"] == n["id"] and f["from"] in on
                                   for f in flows):
            outside.append(m.node_icon("network", n))
            on[n["id"]] = outside[-1].cid
    draw_flows(m, page, on, keep=keep)
    page.finish(Box(children=[col(outside), cloud]))
    return page


def data(m):
    stores = [n for n in m.nodes.values() if m.tier(n) == "data"]
    sts = [w for w in m.workloads.values() if w["kind"] == "sts"]
    if not stores and not sts:
        return None
    page, on = Page("data", m.title("data")), {}
    store_col = [m.node_icon("data", n) for n in stores] + [m.workload_icon("data", w, f"namespace {w['ns']}")
                                                            for w in sts]
    on.update({b.cid[len("data-"):]: b.cid for b in store_col})
    keys = []
    for n in stores:
        for ref in (n.get("kms"), n.get("backup")):
            if ref and ref not in on:
                keys.append(m.node_icon("data", m.nodes[ref]))
                on[ref] = keys[-1].cid
    clients = []
    store_ids = set(on)
    for f in m.flows:
        for near, far in ((f["from"], f["to"]), (f["to"], f["from"])):
            if near in store_ids and far not in on:
                item = m.nodes.get(far)
                if item:
                    clients.append(m.node_icon("data", item))
                elif far in m.workloads:
                    clients.append(m.workload_icon("data", m.workloads[far], f"namespace {m.workloads[far]['ns']}"))
                else:
                    clients.append(icon("data", far, "aws.eks", m.name(far)))
                on[far] = clients[-1].cid
    draw_flows(m, page, on)
    store_cells = {on[s] for s in store_ids}
    page.edges = [e for e in page.edges if e["src"] in store_cells or e["dst"] in store_cells]
    for n in stores:
        if n.get("kms"):
            page.edge(on[n["kms"]], on[n["id"]], "encrypts", "control")
        if n.get("backup"):
            page.edge(on[n["id"]], on[n["backup"]], "backup", "async")
    page.finish(Box(children=[col(clients), col(store_col), col(keys)]))
    return page


def workloads_page(m, selected, view):
    page, on = Page(view, m.title(view)), {}
    clusters, count = [], 0
    for c in m.clusters.values():
        boxes = []
        for ns in c.get("namespaces", []):
            if (c["id"], ns["id"]) not in selected:
                continue
            ws = sorted(ns.get("workloads", []), key=lambda w: KIND_ORDER.index(w["kind"]))
            icons = [m.workload_icon(view, w) for w in ws]
            pol = ns.get("netpol")
            if pol:
                note = [f"{k}: {', '.join(map(str, pol[k]))}" for k in ("in", "out") if pol.get(k)]
                icons.append(icon(view, f"netpol-{ns['id']}", "k8s.netpol", "netpol", note))
            on.update({w["id"]: f"{view}-{w['id']}" for w in ws})
            count += len(icons)
            boxes.append(Box(f"{view}-ns-{c['id']}-{ns['id']}", NAMESPACE, label(f"namespace {ns['id']}"),
                             children=icons, dir="grid", cols=4))
        if boxes:
            clusters.append(Box(f"{view}-{c['id']}", CLUSTER, label(f"EKS {c.get('label', c['id'])}"),
                                children=boxes, dir="col"))
    inbound, outbound = [], []
    for f in m.flows:
        for near, far, side in ((f["to"], f["from"], inbound), (f["from"], f["to"], outbound)):
            if near in m.workloads and near in on and far in m.nodes and far not in on:
                side.append(m.node_icon(view, m.nodes[far]))
                on[far] = side[-1].cid
    draw_flows(m, page, on)
    page.finish(Box(children=[col(inbound), col(clusters), col(outbound)]))
    return page, count + len(inbound) + len(outbound)


def workloads(m):
    selected = [(c["id"], ns["id"]) for c in m.clusters.values() for ns in c.get("namespaces", [])
                if ns.get("workloads")]
    if not selected:
        return []
    page, count = workloads_page(m, set(selected), "workloads")
    if count <= MAX_NODES or len(selected) == 1:
        return [page]
    return [workloads_page(m, {s}, f"workloads-{s[1]}")[0] for s in selected]


def pipeline(m, view, kind, numbered):
    lanes = m.d.get(view) or []
    if not lanes:
        return None
    page, on, boxes, n = Page(view, m.title(view)), {}, [], 0
    for i, lane in enumerate(lanes, 1):
        icons, prev = [], None
        for s in need(lane, "steps", f"{view} lane {lane.get('lane', i)}"):
            base = m.nodes.get(s.get("ref"), {}) if s.get("ref") else {}
            if s.get("ref") and not base:
                raise ModelError(f"{view}: step ref {s['ref']!r} is not a node id")
            sid = s.get("id") or s.get("ref")
            if not sid or sid in on:
                raise ModelError(f"{view}: every step needs a unique id (or ref), got {sid!r}")
            title = s.get("label", base.get("label", sid))
            b = icon(view, sid, s.get("type", base.get("type")), title, s.get("note", ""))
            on[sid] = b.cid
            icons.append(b)
            if prev:
                via = need(s, "via", f"{view} step {sid}")
                n += 1
                page.edge(on[prev[0]], b.cid, via, kind, n if numbered else None, legend=f"{prev[1]} → {title}: {via}")
            prev = (sid, title)
        boxes.append(Box(f"{view}-lane-{i}", LANE, label(need(lane, "lane", f"{view} lane {i}")), children=icons,
                         gap=label_room(s.get("via", "") for s in lane["steps"])))
    page.finish(Box(children=boxes, dir="col"))
    return page


def identity(m):
    items = m.d.get("identities") or []
    if not items:
        return None
    page, on = Page("identity", m.title("identity")), {}
    principals, roles, targets = [], [], []

    def add(ref, box, column):
        if ref not in on:
            column.append(box)
            on[ref] = box.cid

    for it in items:
        p = need(it, "principal", "identity")
        if isinstance(p, dict):
            pid = need(p, "id", "identity principal")
            add(pid, icon("identity", pid, need(p, "type", f"principal {pid}"), p.get("label", pid),
                          p.get("note", "")), principals)
        elif p in m.workloads:
            pid = p
            add(p, m.workload_icon("identity", m.workloads[p], f"namespace {m.workloads[p]['ns']}"), principals)
        elif p in m.nodes:
            pid = p
            add(p, m.node_icon("identity", m.nodes[p]), principals)
        else:
            raise ModelError(f"identity principal {p!r} is not a workload or node id (or an inline mapping)")
        role = need(it, "role", f"identity {pid}")
        add(f"role-{role}", icon("identity", f"role-{role}", "aws.role", role, it.get("role_note", "")), roles)
        page.edge(on[pid], on[f"role-{role}"], need(it, "via", f"identity {pid}"), "control")
        for g in it.get("grants", []):
            t = need(g, "to", f"grant of role {role}")
            if t in m.nodes:
                add(t, m.node_icon("identity", m.nodes[t]), targets)
            elif t in m.clusters:
                add(t, icon("identity", t, "aws.eks", m.name(t)), targets)
            else:
                raise ModelError(f"grant of role {role}: {t!r} is not a node or cluster id")
            page.edge(on[f"role-{role}"], on[t], need(g, "action", f"grant {role} -> {t}"), "request")
    page.finish(Box(children=[col(principals), col(roles), col(targets)]))
    return page


BUILDERS = {
    "overview": overview, "network": network, "data": data,
    "delivery": lambda m: pipeline(m, "delivery", "request", True),
    "observability": lambda m: pipeline(m, "observability", "async", False),
    "identity": identity,
}


def build(doc):
    m = Model(doc)
    want = doc.get("views") or VIEWS
    unknown = [v for v in want if v not in VIEWS]
    if unknown:
        raise ModelError(f"unknown views {unknown}; choose from {VIEWS}")
    pages, skipped = [], []
    for v in want:
        made = workloads(m) if v == "workloads" else [p for p in [BUILDERS[v](m)] if p]
        pages += made
        if not made:
            skipped.append(v)
    if not pages:
        raise ModelError("nothing to draw: the model has no nodes, clusters, pipelines or identities")
    return pages, skipped


def load(path):
    text = Path(path).read_text(encoding="utf-8")
    if str(path).endswith(".json"):
        return json.loads(text)
    try:
        import yaml
    except ImportError:
        raise ModelError("PyYAML is not installed: write the model as .json, or run with `uv run --with pyyaml`")
    return yaml.safe_load(text)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("model")
    ap.add_argument("-o", "--out", required=True)
    args = ap.parse_args()
    try:
        pages, skipped = build(load(args.model))
    except (ModelError, KeyError, TypeError) as e:
        sys.exit(f"model error: {e}")
    write_file(pages, args.out)
    print(f"wrote {args.out}: {len(pages)} pages ({', '.join(p.view for p in pages)})")
    if skipped:
        print(f"no content, no page: {', '.join(skipped)}")


if __name__ == "__main__":
    main()
