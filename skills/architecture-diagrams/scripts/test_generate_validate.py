"""Tests for generate.py and validate.py. Run: python3 -m unittest discover -s scripts (from the skill dir)."""
import copy
import json
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

import generate
import validate

HERE = Path(__file__).resolve().parent
EXAMPLE = HERE.parent / "assets" / "example-model.yaml"


def codes(path):
    return {f[0] for f in validate.validate(str(path))[0]}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)
        self.model = generate.load(EXAMPLE)

    def write(self, doc, name="out.drawio"):
        pages, _ = generate.build(copy.deepcopy(doc))
        path = self.dir / name
        generate.write_file(pages, path)
        return path


class Example(Base):
    def test_example_is_clean_and_has_every_view(self):
        path = self.write(self.model)
        findings, pages = validate.validate(str(path))
        self.assertEqual(findings, [])
        self.assertEqual(pages, generate.VIEWS)

    def test_two_runs_are_byte_identical(self):
        a, b = self.write(self.model, "a.drawio"), self.write(self.model, "b.drawio")
        self.assertEqual(a.read_bytes(), b.read_bytes())

    def test_network_page_shows_every_cidr(self):
        page = ET.parse(self.write(self.model)).getroot().find("diagram[@name='network']")
        text = " ".join(c.get("value", "") for c in page.iter("mxCell"))
        for s in self.model["subnets"] + [self.model["vpc"]]:
            self.assertIn(s["cidr"], text)

    def test_one_netpol_per_namespace_with_a_policy(self):
        page = ET.parse(self.write(self.model)).getroot().find("diagram[@name='workloads']")
        netpols = [c for c in page.iter("mxCell") if "prIcon=netpol" in (c.get("style") or "")]
        want = sum(1 for c in self.model["clusters"] for ns in c["namespaces"] if ns.get("netpol"))
        self.assertEqual(len(netpols), want)

    def test_one_principal_to_role_edge_per_identity(self):
        page = ET.parse(self.write(self.model)).getroot().find("diagram[@name='identity']")
        to_role = [c for c in page.iter("mxCell") if c.get("edge") and c.get("target", "").startswith("identity-role-")]
        self.assertEqual(len(to_role), len(self.model["identities"]))

    def test_json_model_works(self):
        path = self.dir / "m.json"
        path.write_text(json.dumps(self.model))
        pages, _ = generate.build(generate.load(path))
        self.assertEqual(len(pages), 7)


class OnlyPagesWithContent(Base):
    def test_minimal_model_gives_overview_only(self):
        doc = {"system": "tiny", "nodes": [{"id": "u", "type": "aws.users"}, {"id": "f", "type": "aws.lambda"}],
               "flows": [{"from": "u", "to": "f", "label": "HTTPS", "step": 1}]}
        pages, skipped = generate.build(doc)
        self.assertEqual([p.view for p in pages], ["overview"])
        self.assertIn("network", skipped)

    def test_crowded_workloads_split_per_namespace(self):
        doc = copy.deepcopy(self.model)
        ns = doc["clusters"][0]["namespaces"][0]
        ns["workloads"] += [{"id": f"job{i}", "kind": "job"} for i in range(8)]
        pages, _ = generate.build(doc)
        views = [p.view for p in pages]
        self.assertNotIn("workloads", views)
        self.assertIn("workloads-storefront", views)


class ModelErrors(Base):
    def bad(self, mutate, needle):
        doc = copy.deepcopy(self.model)
        mutate(doc)
        with self.assertRaises(generate.ModelError) as cm:
            generate.build(doc)
        self.assertIn(needle, str(cm.exception))

    def test_unknown_type(self):
        self.bad(lambda d: d["nodes"][0].update(type="aws.rdss"), "unknown type")

    def test_dangling_flow(self):
        self.bad(lambda d: d["flows"].append({"from": "web", "to": "nope", "label": "x"}), "'nope'")

    def test_step_gap(self):
        self.bad(lambda d: d["flows"][0].update(step=9), "1..n")

    def test_unlabelled_flow(self):
        self.bad(lambda d: d["flows"][0].pop("label"), "needs a label")

    def test_duplicate_id(self):
        self.bad(lambda d: d["nodes"].append({"id": "db", "type": "aws.rds"}), "duplicate id")


class Mutations(Base):
    """Each broken file fails with its own code."""

    def mutate(self, fn):
        path = self.write(self.model)
        tree = ET.parse(path)
        fn(tree.getroot())
        tree.write(path)
        return codes(path)

    @staticmethod
    def cell(root, cid):
        return root.find(f".//mxCell[@id='{cid}']")

    def test_unknown_res_icon(self):
        def f(r):
            c = self.cell(r, "overview-dns")
            c.set("style", c.get("style").replace("route_53", "route_54"))
        self.assertIn("E_SHAPE", self.mutate(f))

    def test_dangling_edge(self):
        self.assertIn("E_EDGE_REF", self.mutate(lambda r: self.cell(r, "overview-e1").set("target", "ghost")))

    def test_duplicate_id(self):
        self.assertIn("E_DUP_ID", self.mutate(lambda r: self.cell(r, "network-alb").set("id", "overview-alb")))

    def test_overlapping_boxes(self):
        def f(r):
            a, b = self.cell(r, "overview-cdn").find("mxGeometry"), self.cell(r, "overview-waf").find("mxGeometry")
            b.set("y", a.get("y"))
        self.assertIn("E_OVERLAP", self.mutate(f))

    def test_subnet_outside_vpc(self):
        self.assertIn("E_NESTING", self.mutate(
            lambda r: self.cell(r, "network-public-a").set("parent", "network-region")))

    def test_resource_icon_stroke(self):
        def f(r):
            c = self.cell(r, "overview-dns")
            c.set("style", c.get("style").replace("strokeColor=#ffffff", "strokeColor=none"))
        self.assertIn("E_ICON_STROKE", self.mutate(f))

    def test_step_gap(self):
        self.assertIn("E_STEPS", self.mutate(lambda r: self.cell(r, "overview-e1-step").set("value", "9")))

    def test_child_outside_container(self):
        self.assertIn("E_OUTSIDE", self.mutate(
            lambda r: self.cell(r, "network-alb").find("mxGeometry").set("x", "5000")))

    def test_compressed_page(self):
        def f(r):
            d = r.find("diagram")
            d.remove(d.find("mxGraphModel"))
            d.text = "7VxZc+o4Fv41"
        self.assertIn("E_COMPRESSED", self.mutate(f))

    def test_not_xml(self):
        path = self.dir / "broken.drawio"
        path.write_text("<mxfile><diagram>")
        self.assertEqual(codes(path), {"E_XML"})


BOX = "rounded=0;html=1;"
ICON = "shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.lambda;strokeColor=#ffffff;verticalLabelPosition=bottom;"
GROUP = "rounded=1;html=1;container=1;verticalAlign=top;align=left;spacingLeft=10;"
PINS = "edgeStyle=none;exitX={};exitY={};entryX={};entryY={};"


def page(cells):
    """A one-page file from (id, kind, attrs) tuples: kind v = vertex (x, y, w, h, style, value, parent),
    e = edge (src, dst, style, points, value, label_x, offset), b = badge (edge, x, offset)."""
    out = ['<mxfile><diagram id="p" name="p"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>',
           '<mxCell id="t" value="t" style="text;archRole=title;" vertex="1" parent="1">'
           '<mxGeometry x="0" y="-400" width="10" height="10" as="geometry"/></mxCell>',
           '<mxCell id="l" value="l" style="archRole=legend;" vertex="1" parent="1">'
           '<mxGeometry x="0" y="-380" width="10" height="10" as="geometry"/></mxCell>']
    for cid, kind, a in cells:
        if kind == "v":
            x, y, w, h, style, value, parent = a
            out.append(f'<mxCell id="{cid}" value="{value}" style="{style}" vertex="1" parent="{parent}">'
                       f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>')
        elif kind == "e":
            src, dst, style, points, value, lx, off = a
            pts = "".join(f'<mxPoint x="{x}" y="{y}"/>' for x, y in points)
            out.append(f'<mxCell id="{cid}" value="{value}" style="{style}" edge="1" parent="1" source="{src}" '
                       f'target="{dst}"><mxGeometry x="{lx}" y="0" relative="1" as="geometry">'
                       f'<Array as="points">{pts}</Array><mxPoint x="{off[0]}" y="{off[1]}" as="offset"/>'
                       '</mxGeometry></mxCell>')
        else:
            edge, x, off = a
            out.append(f'<mxCell id="{cid}" value="1" style="ellipse;archBadge=1;" vertex="1" parent="{edge}">'
                       f'<mxGeometry x="{x}" y="0" width="24" height="24" relative="1" as="geometry">'
                       f'<mxPoint x="{off[0]}" y="{off[1]}" as="offset"/></mxGeometry></mxCell>')
    out.append("</root></mxGraphModel></diagram></mxfile>")
    return "".join(out)


def v(cid, x, y, w=48, h=48, style=BOX, value="", parent="1"):
    return (cid, "v", (x, y, w, h, style, value, parent))


def e(cid, src, dst, pins=(1, 0.5, 0, 0.5), points=(), value="x", lx=0, off=(0, 0)):
    return (cid, "e", (src, dst, PINS.format(*pins), points, value, lx, off))


class RoutingChecks(unittest.TestCase):
    """Each routing defect seen in a rejected diagram fails with its own code."""

    def codes(self, cells):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "p.drawio"
            path.write_text(page(cells))
            return codes(path)

    def test_clean_straight_edge(self):
        self.assertEqual(self.codes([v("a", 0, 0), v("b", 300, 0), e("e1", "a", "b")]), set())

    def test_edge_through_a_vertex_it_does_not_join(self):
        self.assertIn("E_EDGE_THROUGH", self.codes([v("a", 0, 0), v("c", 150, 0), v("b", 300, 0),
                                                    e("e1", "a", "b", value="")]))

    def test_edge_through_a_title_band(self):
        self.assertEqual(self.codes([v("a", 0, -20), v("k", 150, -10, 300, 200, GROUP, "namespace code-review"),
                                     v("b", 50, 100, parent="k"),
                                     e("e1", "a", "b", (1, 0.5, 0.5, 0), [(224, 4)], off=(0, 300))]),
                         {"E_EDGE_TITLE"})

    def test_edge_through_a_container_holding_neither_end(self):
        self.assertIn("E_EDGE_THROUGH", self.codes([v("a", 0, 0), v("k", 120, -60, 100, 200, GROUP, "k"),
                                                    v("b", 300, 0), e("e1", "a", "b", value="")]))

    def test_two_edges_on_one_line(self):
        self.assertIn("E_EDGE_OVERLAP", self.codes([v("a", 0, 0), v("b", 300, 0), v("c", 0, 100),
                                                    e("e1", "a", "b", (1, 0.5, 0, 0.5)),
                                                    e("e2", "c", "b", (1, 0.5, 0, 0.6), [(150, 124), (150, 29),
                                                                                         (250, 29)])]))

    def test_label_on_a_vertex(self):
        self.assertIn("E_LABEL_OVERLAP", self.codes([v("a", 0, 0), v("b", 300, 0), v("c", 150, -80),
                                                     e("e1", "a", "b", value="read/write 5432", off=(0, -80))]))

    def test_badges_on_each_other(self):
        self.assertIn("E_LABEL_OVERLAP", self.codes([v("a", 0, 0), v("b", 400, 0), v("c", 0, 60), v("d", 400, 60),
                                                     e("e1", "a", "b"), e("e2", "c", "d"),
                                                     ("e1-step", "b", ("e1", -0.5, (-12, -12))),
                                                     ("e2-step", "b", ("e2", -0.5, (-12, -60)))]))

    def test_arrow_enters_from_the_far_side(self):
        self.assertIn("E_ARROW_SIDE", self.codes([v("a", 0, 0), v("b", 300, 0),
                                                  e("e1", "a", "b", (1, 0.5, 1, 0.5),
                                                    [(150, 24), (150, 120), (400, 120), (400, 24)])]))

    def test_edge_through_an_icon_label(self):
        self.assertIn("E_ICON_LABEL", self.codes([v("a", 0, 0), v("b", 300, 0), v("c", 150, -36, style=ICON,
                                                                                  value="&lt;b&gt;Lambda&lt;/b&gt;"),
                                                  e("e1", "a", "b", value="")]))

    def test_unpinned_edge_has_no_known_path(self):
        self.assertIn("E_ROUTE", self.codes([v("a", 0, 0), v("b", 300, 0),
                                             ("e1", "e", ("a", "b", "edgeStyle=orthogonalEdgeStyle;", (), "x", 0,
                                                          (0, 0)))]))


class Routing(Base):
    def test_edges_from_one_box_get_their_own_lanes_and_badges(self):
        doc = {"system": "s", "nodes": [{"id": "lb", "type": "aws.alb"}, {"id": "db", "type": "aws.rds"},
                                        {"id": "api", "type": "aws.internet", "tier": "external"}],
               "clusters": [{"id": "k", "namespaces": [{"id": n, "workloads": [{"id": f"w{n}", "kind": "deploy"}]}
                                                       for n in ("a", "b", "c", "d")] +
                             [{"id": "app", "workloads": [{"id": "web", "kind": "deploy"},
                                                          {"id": "job", "kind": "deploy"}]}]}],
               "flows": [{"from": "lb", "to": "web", "label": "HTTP 8080", "step": 1},
                         {"from": "web", "to": "db", "label": "read/write 5432", "step": 2},
                         {"from": "job", "to": "api", "label": "443 via NAT", "step": 3}]}
        path = self.write(doc)
        self.assertEqual(validate.validate(str(path))[0], [])
        overview = ET.parse(path).getroot().find("diagram[@name='overview']")
        edges = [c for c in overview.iter("mxCell") if c.get("edge")]
        self.assertEqual(len(edges), 3)
        self.assertTrue(all("exitX=" in c.get("style") and c.find("mxGeometry/Array") is not None for c in edges))


if __name__ == "__main__":
    unittest.main()
