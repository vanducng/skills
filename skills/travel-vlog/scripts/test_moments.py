#!/usr/bin/env python3
"""Unit tests for moments, the content check, the ending and the map card manifest: signal rows in, no footage."""
import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ending  # noqa: E402
import mapcard  # noqa: E402
import moments as mo  # noqa: E402

KEY = lambda p: Path(p).stem  # noqa: E731


def win_cues():
    sound = mo.sound_cues([{"t": 371.0, "dur": 1.5, "label": "screaming", "conf": 0.9},
                           {"t": 371.7, "dur": 1.5, "label": "children_shouting", "conf": 0.5},
                           {"t": 200.0, "dur": 1.5, "label": "speech", "conf": 0.9}])
    action = mo.action_cues([(t / 10, 300.0 if 3680 <= t <= 3682 else 50.0) for t in range(3000, 4000)])
    return sound + action


class Moments(unittest.TestCase):
    def test_sound_groups_and_merge(self):
        cues = win_cues()
        cheers = [c for c in cues if c["kind"] == "cheer"]
        self.assertEqual(len(cheers), 1)
        self.assertAlmostEqual(cheers[0]["score"], 0.9)

    def test_cause_pairs_with_reaction(self):
        ms = mo.pair_moments(win_cues())
        win = [m for m in ms if m["reaction"]]
        self.assertEqual(len(win), 1)
        self.assertAlmostEqual(win[0]["cause"]["t"], 368.0, places=1)
        self.assertLessEqual(win[0]["t0"], win[0]["cause"]["t"])
        self.assertTrue(win[0]["star"])

    def test_reaction_alone_has_no_cause(self):
        ms = mo.pair_moments(mo.sound_cues([{"t": 10, "dur": 1.5, "label": "laughter", "conf": 0.95}]))
        self.assertIsNone(ms[0]["cause"])

    def test_voice_cues(self):
        cues = mo.voice_cues([{"start": 1, "end": 2, "text": "Wow, yay!"}, {"start": 3, "end": 4, "text": "subscribe",
                                                                            "doubtful": True},
                              {"start": 5, "end": 6, "text": "Henry, look"}], names=["Henry"])
        self.assertEqual([c["kind"] for c in cues], ["exclaim", "exclaim"])
        self.assertIn("name", cues[1]["label"])

    def test_smile_jump(self):
        frames = [{"t": 0, "mouths": [{"wide": 0.18, "open": 0.02}]}, {"t": 1, "mouths": [{"wide": 0.29, "open": 0.12}]}]
        self.assertEqual([c["t"] for c in mo.face_cues(frames)], [1.0])

    def test_action_alone_is_not_starred(self):
        ms = mo.pair_moments(mo.action_cues([(t / 10, 300.0 if t == 50 else 50.0) for t in range(100)]))
        self.assertEqual([m["star"] for m in ms], [False])

    def test_camera_motion_is_not_action(self):
        self.assertEqual(mo.action_cues([(t / 10, 80.0) for t in range(100)]), [])


class ContentCheck(unittest.TestCase):
    def setUp(self):
        self.data = {"092": {"moments": mo.pair_moments(win_cues())}}
        self.win = next(m for m in self.data["092"]["moments"] if m["reaction"])

    def shots(self, a, b):
        return [{"src": "/x/092.mp4", "in": 300.0, "out": 340.0}, {"src": "/x/092.mp4", "in": a, "out": b}]

    def test_kept_win_passes(self):
        self.assertEqual(mo.content_problems(self.shots(367.0, 374.0), self.data, [], [], KEY), [])

    def test_dropped_win_fails(self):
        probs = mo.content_problems(self.shots(380.0, 390.0), self.data, [], [], KEY)
        self.assertTrue(any("starred moment" in p for p in probs))

    def test_drop_needs_operator(self):
        d = [{"id": self.win["id"], "reason": "privacy", "approved_by": "writer"}]
        self.assertTrue(any("approved_by" in p for p in mo.content_problems(self.shots(380.0, 390.0), self.data, d, [], KEY)))
        d[0]["approved_by"] = "operator"
        self.assertEqual(mo.content_problems(self.shots(380.0, 390.0), self.data, d, [], KEY), [])

    def test_reaction_without_cause_fails(self):
        probs = mo.content_problems(self.shots(370.5, 374.0), self.data, [], [], KEY)
        self.assertTrue(any("without its cause" in p for p in probs))

    def test_baked_clip_names_its_source(self):
        shots = [{"src": "/w/c17.mp4", "in": 0, "out": 4.9, "source": {"src": "/x/092.mp4", "in": 367.0, "out": 374.0}}]
        self.assertEqual(mo.content_problems(shots, self.data, [], [], KEY), [])

    def test_no_moments_file_fails(self):
        self.assertTrue(mo.content_problems(self.shots(1, 2), {}, [], [], KEY))


class Ending(unittest.TestCase):
    def track(self):
        # 20 s of music with a breath at 10 s, then a 2 s decay to silence at 18 s
        lv = [-14.0] * 72
        lv[40] = -40.0
        lv += [-20.0, -26.0, -32.0, -38.0, -44.0, -50.0, -60.0, -70.0]
        return lv

    def test_phrase_ends_and_outro(self):
        lv = self.track()
        self.assertEqual(ending.phrase_ends(lv), [10.0, 19.25])
        self.assertEqual(ending.outro_from(lv, 12.0), 7.25)

    def edit(self, last=5.0, **music):
        return {"shots": [{"in": 0, "out": 6}, {"in": 0, "out": last}], "ending": {"picture_fade": 2.0},
                "music": [{"file": "m.mp3", "at": 0, **music}]}

    def test_complete_ending_passes(self):
        self.assertEqual(ending.ending_problems(self.edit(end="outro"), 11.0, -60, {"m.mp3": self.track()}), [])

    def test_sudden_ending_fails(self):
        e = self.edit(last=1.5, **{"from": 5.0})
        e["ending"]["picture_fade"] = 0.5
        probs = ending.ending_problems(e, 7.5, -18, {"m.mp3": self.track()})
        self.assertEqual(len(probs), 4)

    def test_end_card_is_not_the_closing_shot(self):
        e = self.edit(end="outro")
        e["shots"].append({"in": 0, "out": 2.5, "still": True, "end_card": True})
        self.assertEqual(ending.ending_problems(e, 13.5, -60, {"m.mp3": self.track() + [-90] * 2}), [])


class MapCard(unittest.TestCase):
    def write(self, td, **kw):
        m = {"card": {"name": "Lehua Night Market", "name_zh": "永和樂華夜市", "district": "Yonghe District",
                      "city": "New Taipei", "time": "19:00"}, "geography": 400, "pin_check": {"distance_m": 40}}
        for k, v in kw.items():
            m[k] = v
        png = Path(td) / "nm-map.png"
        png.with_suffix(".card.json").write_text(json.dumps(m))
        return png

    def test_good_card(self):
        with tempfile.TemporaryDirectory() as td:
            self.assertEqual(mapcard.card_manifest_problems(2, self.write(td)), [])

    def test_empty_card_fails(self):
        with tempfile.TemporaryDirectory() as td:
            self.assertTrue(mapcard.card_manifest_problems(2, self.write(td, geography=0)))
            self.assertTrue(mapcard.card_manifest_problems(2, Path(td) / "old-map.png"))

    def test_unchecked_pin_fails(self):
        with tempfile.TemporaryDirectory() as td:
            self.assertTrue(mapcard.card_manifest_problems(2, self.write(td, pin_check={"distance_m": 4000})))
            png = self.write(td, pin_check={"distance_m": None, "checked_by": "phone GPS EXIF"})
            self.assertEqual(mapcard.card_manifest_problems(2, png), [])

    @unittest.skipUnless(importlib.util.find_spec("PIL"), "needs Pillow")
    def test_draw_offline(self):
        osm = {"elements": [{"type": "way", "tags": {"highway": "trunk", "tunnel": "yes"},
                             "geometry": [{"lat": 25.0, "lon": 121.5}, {"lat": 25.01, "lon": 121.52}]},
                            {"type": "way", "tags": {"leisure": "park"}, "geometry": [
                                {"lat": 25.0, "lon": 121.5}, {"lat": 25.01, "lon": 121.5}, {"lat": 25.01, "lon": 121.51},
                                {"lat": 25.0, "lon": 121.5}]},
                            {"type": "way", "tags": {"waterway": "river"},
                             "geometry": [{"lat": 25.0, "lon": 121.49}, {"lat": 25.02, "lon": 121.53}]},
                            {"type": "node", "lat": 25.01, "lon": 121.52, "tags": {"place": "town", "name": "Yonghe"}}]}
        card = {"name": "X", "name_zh": "X", "lat": 25.008, "lon": 121.512, "district": "D", "city": "C", "time": "19:00"}
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "x-map.png"
            out.with_suffix(".osm.json").write_text(json.dumps({**osm, "layers": list(mapcard.LAYERS)}))
            m = mapcard.make_card(card, out, check=False)
            self.assertTrue(out.is_file())
            self.assertEqual(m["features"], {"green": 1, "river": 1, "place": 1})
            self.assertEqual(m["geography"], 1)

    def test_null_points_split_a_way(self):
        g = [{"lat": 1, "lon": 1}, {"lat": 2, "lon": 2}, None, None, {"lat": 3, "lon": 3}, {"lat": 4, "lon": 4}]
        self.assertEqual(mapcard.runs(g), [[(1, 1), (2, 2)], [(3, 3), (4, 4)]])
        osm = {"elements": [{"type": "relation", "tags": {"x": "y"}, "members": [{"geometry": g}, {"geometry": None}]}]}
        self.assertEqual(len(list(mapcard.ways(osm))), 2)

    def test_line_styles(self):
        self.assertEqual(mapcard.line_style("coast", 7.0, True), (mapcard.SHORE, 2))
        self.assertEqual(mapcard.line_style("coast", 7.0, False), (mapcard.WATER, 28))
        self.assertEqual(mapcard.line_style("river", 2.5, True)[1], 14)
        self.assertEqual(mapcard.line_style("river", 7.0, True)[1], 5)
        self.assertEqual(mapcard.line_style("river", 20.0, False)[1], 4)

    @unittest.skipUnless(importlib.util.find_spec("PIL"), "needs Pillow")
    def test_sea_fill_and_null_points(self):
        from PIL import Image
        coast = [{"lat": 24.90, "lon": 121.90}, None, {"lat": 24.95, "lon": 121.91}, {"lat": 25.00, "lon": 121.93}]
        osm = {"elements": [{"type": "way", "tags": {"natural": "coastline"}, "geometry": coast},
                            {"type": "relation", "tags": {"boundary": "administrative", "admin_level": "7"},
                             "members": [{"type": "way", "geometry": [{"lat": 24.94, "lon": 121.85}, None,
                                                                      {"lat": 24.96, "lon": 121.86}]}]}]}
        card = {"name": "X", "name_zh": "X", "lat": 24.95, "lon": 121.90, "district": "D", "city": "C",
                "time": "14:44", "radius_km": 7.0, "sea": "east"}
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "x-map.png"
            out.with_suffix(".osm.json").write_text(json.dumps({**osm, "layers": list(mapcard.LAYERS)}))
            mapcard.make_card(card, out, check=False)
            im = Image.open(out)
            self.assertEqual(im.getpixel((im.width - 5, im.height // 2))[:3], mapcard.WATER)
            self.assertEqual(im.getpixel((5, im.height // 3))[:3], mapcard.PAPER)


if __name__ == "__main__":
    unittest.main()
