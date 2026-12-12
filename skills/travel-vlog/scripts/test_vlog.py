#!/usr/bin/env python3
"""Unit tests for the parts of vlog.py that need no footage: naming, view filters, sound flags."""
import array
import importlib.util
import json
import math
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest import mock
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import vlog  # noqa: E402

needs_pil = unittest.skipUnless(importlib.util.find_spec("PIL"), "needs Pillow")
needs_ffmpeg = unittest.skipUnless(shutil.which("ffmpeg"), "needs ffmpeg")


class Naming(unittest.TestCase):
    def test_good(self):
        self.assertEqual(vlog.check_name("tw26-d01-01-arrival", "Taiwan 2026 · Day 1 · Arrival"), [])

    def test_bad_stem(self):
        self.assertTrue(vlog.check_name("Taiwan_day1_arrival"))
        self.assertTrue(vlog.check_name("tw26-d1-01-arrival"))

    def test_day_mismatch(self):
        errs = vlog.check_name("tw26-d02-01-market", "Taiwan 2026 · Day 3 · Market")
        self.assertTrue(any("does not match" in e for e in errs))


class Views(unittest.TestCase):
    def test_dfisheye_uses_v360(self):
        f = vlog.view_filter({"yaw": 180, "fov": 100}, "dfisheye", 1920, 1080)
        self.assertIn("v360=input=dfisheye", f)
        self.assertIn("yaw=180.0", f)

    def test_insv_joins_streams(self):
        self.assertTrue(vlog.video_in("insv").startswith("[0:v:1][0:v:0]hstack"))
        self.assertEqual(vlog.video_in("flat"), "[0:v]")

    def test_flat_rotate(self):
        self.assertIn("transpose=clock", vlog.view_filter({"rotate": 90}, "flat", 1920, 1080))


class Sound(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        (self.tmp / "LRV_20261125_080000_01_001.transcript.json").write_text(json.dumps({
            "clip": "LRV_20261125_080000_01_001.lrv",
            "segments": [
                {"start": 1.0, "end": 3.0, "text": "nice view here"},
                {"start": 5.0, "end": 7.0, "text": "mật khẩu là 4821"},
                {"start": 8.0, "end": 9.0, "text": "say hi to Lan"},
            ]}))

    def edit(self, mute=()):
        return {"stem": "tw26-d01-01-test", "transcripts": str(self.tmp),
                "shots": [{"src": "/x/VID_20261125_080000_00_001.mp4", "in": 0, "out": 10, "mute": list(mute)}]}

    def test_flags_unmuted_password_and_name(self):
        rep = vlog.sound_report(self.edit(), self.tmp, ["Lan"])
        self.assertEqual([r["source"][0] for r in rep["flagged_unmuted"]], [5.0, 8.0])

    def test_mute_clears_flags(self):
        rep = vlog.sound_report(self.edit(mute=[[4.5, 9.5]]), self.tmp, ["Lan"])
        self.assertEqual(rep["flagged_unmuted"], [])

    def test_transcript_without_clip_key_matches_by_file_name(self):
        f = self.tmp / "LRV_20261125_080000_01_001.transcript.json"
        f.write_text(json.dumps({"segments": [{"start": 5.0, "end": 7.0, "text": "mật khẩu là 4821"}]}))
        rep = vlog.sound_report(self.edit(), self.tmp, [])
        self.assertEqual([r["source"][0] for r in rep["flagged_unmuted"]], [5.0])

    def test_missing_transcript(self):
        e = self.edit()
        e["shots"][0]["src"] = "/x/VID_20261125_090000_00_002.mp4"
        self.assertTrue(vlog.sound_report(e, self.tmp, [])["missing"])

    @needs_ffmpeg
    def test_transcribe_writes_an_empty_transcript_for_a_clip_with_no_audio(self):
        clip = self.tmp / "silent.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=64x36:d=1", str(clip)], check=True)
        with mock.patch.object(vlog, "whisper_cmd", side_effect=AssertionError("whisper must not run")):
            vlog.cmd_transcribe(mock.Mock(out=str(self.tmp / "tr"), clips=[str(clip)], force=False))
        t = json.loads((self.tmp / "tr" / "silent.transcript.json").read_text())
        self.assertEqual((t["segments"], t["no_audio"]), ([], True))

    @needs_ffmpeg
    def test_transcribe_reads_whisper_output_for_a_clip_name_with_dots(self):
        clip = self.tmp / "1128-085pm-MW2_-0.02-13.8_cp_fs.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=64x36:d=1", "-f", "lavfi", "-i", "sine=d=1",
                        "-shortest", str(clip)], check=True)
        fake = self.tmp / "fake_whisper.py"
        fake.write_text("import json, os, sys\n"
                        "a = sys.argv[1]; d = sys.argv[sys.argv.index('--output-dir') + 1]\n"
                        "stem = os.path.splitext(os.path.splitext(os.path.basename(a))[0])[0]\n"
                        "json.dump({'language': 'en', 'segments': [{'start': 0, 'end': 1, 'text': 'hi'}]},"
                        " open(os.path.join(d, stem + '.json'), 'w'))\n")
        with mock.patch.object(vlog, "whisper_cmd", return_value=[sys.executable, str(fake)]):
            vlog.cmd_transcribe(mock.Mock(out=str(self.tmp / "tr"), clips=[str(clip)], force=False, model="m", language=None))
        t = json.loads((self.tmp / "tr" / f"{clip.stem}.transcript.json").read_text())
        self.assertEqual([s["text"] for s in t["segments"]], ["hi"])

    def test_english_the_is_not_a_card_and_doubtful_hits_are_listen(self):
        f = self.tmp / "LRV_20261125_080000_01_001.transcript.json"
        f.write_text(json.dumps({"clip": "LRV_20261125_080000_01_001.lrv", "segments": [
            {"start": 1.0, "end": 2.0, "text": "look at the waterfall"},
            {"start": 3.0, "end": 4.0, "text": "đưa thẻ đây"},
            {"start": 5.0, "end": 6.0, "text": "1 2 3 4 5 6 7 8 9", "doubtful": True}]}))
        rep = vlog.sound_report(self.edit(), self.tmp, [])
        self.assertEqual([r["source"][0] for r in rep["flagged_unmuted"]], [3.0])
        self.assertEqual([r["source"][0] for r in rep["listen"]], [5.0])

    def test_ordinary_speech_stays_audible(self):
        for s in ("the view is nice", "we're going to the market", "locally famous", "a so-called night market",
                  "a master shot", "in the river", "in 2026", "meet at 10 30", "walk 12-15 minutes",
                  "about 10.5 km"):
            self.assertIsNone(vlog.FLAG_RE.search(s), s)
        for s in ("mật khẩu là 4821", "pay by Mastercard", "gọi cho anh", "call me", "đưa thẻ"):
            self.assertIsNotNone(vlog.FLAG_RE.search(s), s)

    def test_short_number_flags_only_beside_a_secret_word(self):
        f = self.tmp / "LRV_20261125_080000_01_001.transcript.json"
        f.write_text(json.dumps({"clip": "LRV_20261125_080000_01_001.lrv", "segments": [
            {"start": 1.0, "end": 2.0, "text": "we landed in 2026"},
            {"start": 3.0, "end": 4.0, "text": "the PIN is 4821"}]}))
        rep = vlog.sound_report(self.edit(), self.tmp, [])
        self.assertEqual([r["source"][0] for r in rep["flagged_unmuted"]], [3.0])

    def test_timelapse_is_silent(self):
        e = self.edit()
        e["shots"][0]["speed"] = 10
        rep = vlog.sound_report(e, self.tmp, ["Lan"])
        self.assertEqual(rep["lines"], [])


class Stills(unittest.TestCase):
    def test_still_shot_is_a_silent_card(self):
        tmp = Path(tempfile.mkdtemp())
        (tmp / "map.png").write_bytes(b"png")
        p = tmp / "e.json"
        p.write_text(json.dumps({"stem": "tw26-d02-01-test", "title": "Taiwan 2026 · Day 2 · Test",
                                 "output_dir": str(tmp), "shots": [{"still": str(tmp / "map.png"), "dur": 4}]}))
        e, _ = vlog.load_edit(str(p))
        s = e["shots"][0]
        self.assertEqual((s["src"], s["in"], s["out"], s["audio"]), (str(tmp / "map.png"), 0.0, 4.0, 0))
        self.assertEqual(vlog.planned_duration(e), 4.0)
        self.assertEqual(vlog.sound_report(e, tmp, [])["missing"], [])

    def test_card_keeps_its_own_in_and_out(self):
        tmp = Path(tempfile.mkdtemp())
        (tmp / "map.png").write_bytes(b"png")
        p = tmp / "e.json"
        p.write_text(json.dumps({"stem": "tw26-d02-01-test", "title": "Taiwan 2026 · Day 2 · Test", "output_dir": str(tmp),
                                 "shots": [{"src": str(p), "in": 0, "out": 5, "title": {"text": "T"}},
                                           {"still": str(tmp / "map.png"), "in": 0, "out": 6}]}))
        e, _ = vlog.load_edit(str(p), writing=False)
        vlog.use_style(e)
        self.assertIn("2.5 to 4 s", " | ".join(vlog.card_problems(e)))

    @needs_ffmpeg
    def test_silence_at_the_start_counts(self):
        out = Path(tempfile.mkdtemp()) / "g.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "anullsrc=d=4", "-f", "lavfi", "-i", "sine=d=4",
                        "-filter_complex", "[0][1]concat=n=2:v=0:a=1", str(out)], check=True)
        self.assertEqual(len(vlog.bed_gaps(out, 8.0)), 1)

    def test_card_and_caption_limits(self):
        vlog.use_style({})
        shot = lambda **k: {"src": "x", "in": 0, "out": 12, **k}
        ok = {"shots": [shot(title={"text": "Shifen"}), {"still": "m.png", "in": 0, "out": 3},
                        shot(caption="Lanterns up, wishes written"), shot(caption={"text": "The train", "at": 2}),
                        shot(caption={"text": "We watched, but skipped our own:\nthe paper comes down as trash", "at": 5, "dur": 3.2})]}
        self.assertEqual(vlog.card_problems(ok), [])
        three = {"shots": [shot(title={"text": "T"}), shot(caption="a\nb\nc")]}
        self.assertIn("over two lines", " | ".join(vlog.card_problems(three)))
        bad = {"shots": [shot(caption="On the opener"), {"still": "m.png", "in": 0, "out": 6},
                         {"still": "n.png", "in": 0, "out": 3}, shot(caption="x" * 43, title={"text": "T"}),
                         shot(caption={"text": "Late", "at": 11}), shot(caption="Close"), shot(caption="Too close")]}
        probs = " | ".join(vlog.card_problems(bad))
        for want in ("opening shot", "2.5 to 4 s", "over 42", "same shot", "ends after", "one map card", "less than 10 s apart"):
            self.assertIn(want, probs)
        card_text = {"shots": [shot(title={"text": "T"}), {"still": "m.png", "in": 0, "out": 3, "caption": "Shifen"}]}
        self.assertIn("a card draws no caption", " | ".join(vlog.card_problems(card_text)))

    @needs_pil
    def test_caption_box_is_centred_low_with_the_text_inside(self):
        from PIL import Image
        vlog.use_style({"style": {"caption": {"box": "#000000", "box_alpha": 1.0, "color": "#FFFFFF"}}})
        out = Path(tempfile.mkdtemp()) / "c.png"
        vlog.caption_png("Lanterns up, wishes written", 1920, 1080, out)
        alpha = Image.open(out).getchannel("A")
        x0, y0, x1, y1 = alpha.getbbox()
        self.assertLessEqual(abs((x0 + x1) / 2 - 960), 2)
        self.assertEqual(y1 - 1, 1080 - 112)  # getbbox ends one past the last row
        self.assertTrue(60 <= y1 - y0 <= 110, y1 - y0)
        inside = Image.open(out).convert("RGB").crop((x0 + 30, y0 + 10, x1 - 30, y1 - 10))
        self.assertEqual(inside.getextrema()[0][1], 255)
        one_line = y1 - y0
        vlog.caption_png("We watched, but skipped our own:\nthe paper comes down as trash", 1920, 1080, out)
        x0, y0, x1, y1 = Image.open(out).getchannel("A").getbbox()
        self.assertEqual(y1 - 1, 1080 - 112)
        self.assertGreater(y1 - y0, 1.6 * one_line)
        self.assertLessEqual(abs((x0 + x1) / 2 - 960), 2)


class TitleShade(unittest.TestCase):
    @needs_pil
    def test_shade_sits_in_the_lower_left_corner(self):
        from PIL import Image
        vlog.use_style({"style": {"title_shade": 0.55}})
        out = Path(tempfile.mkdtemp()) / "t.png"
        vlog.title_png({"text": ""}, 1920, 1080, out)
        a = Image.open(out).getchannel("A")
        self.assertGreater(a.getpixel((5, 1075)), 100)
        for corner in ((5, 5), (1915, 1075), (1915, 5)):
            self.assertEqual(a.getpixel(corner), 0, corner)
        vlog.use_style({})
        vlog.title_png({"text": ""}, 1920, 1080, out)
        self.assertIsNone(Image.open(out).getchannel("A").getbbox())


class People(unittest.TestCase):
    def test_track_eases_the_short_way_round(self):
        track = [[0, 170, 0], [2, -170, 10]]
        self.assertEqual(vlog.track_at(track, 0), (170.0, 0.0))
        y, p = vlog.track_at(track, 1)
        self.assertAlmostEqual(y, 180.0)
        self.assertAlmostEqual(p, 5.0)
        self.assertEqual(vlog.track_at(track, 5), (-170.0, 10.0))

    def test_empty_view_fails_only_with_people_elsewhere_or_flat(self):
        e = {"shots": [{"src": "a"}, {"src": "b"}, {"src": "c", "landmark": "waterfall"}, {"src": "d"}]}
        nobody = [{"t": t, "in_view": 0} for t in range(6)]
        missed = [{"t": t, "in_view": 0, "sphere": [[90.0, 0.0]]} for t in range(6)]
        empty360 = [{"t": t, "in_view": 0, "sphere": []} for t in range(6)]
        rep = {"shots": {"1": {"projection": "insv", "every": 1, "samples": missed},
                         "2": {"projection": "flat", "every": 1, "samples": nobody},
                         "3": {"projection": "flat", "every": 1, "samples": nobody},
                         "4": {"projection": "insv", "every": 1, "samples": empty360}}}
        probs = vlog.people_problems(e, rep)
        self.assertEqual([p.split(":")[0] for p in probs], ["shot 1", "shot 2"])
        self.assertIn("view.track", probs[0])
        self.assertTrue(vlog.people_problems(e, None))

    def test_track_filter_sends_relative_steps(self):
        out = Path(tempfile.mkdtemp()) / "c.cmd"
        f = vlog.track_filter({"track": [[0, 0, 0], [1, 90, 0]]}, 1920, 1080, 1.0, 10, out)
        self.assertIn("yaw=0.0", f)
        steps = [float(l.split("yaw ")[1].split(",")[0]) for l in out.read_text().splitlines()]
        self.assertAlmostEqual(sum(steps), 90.0, places=3)


class ThumbLines(unittest.TestCase):
    def test_phrases_split_into_balanced_lines(self):
        self.assertEqual(vlog.thumb_lines(["TAXI TO", "TAIPEI"]), ["TAXI TO", "TAIPEI"])
        self.assertEqual(vlog.thumb_lines(["FIRST", "TIME", "TAIWAN"]), ["FIRST TIME", "TAIWAN"])
        self.assertEqual(vlog.thumb_lines(["ZHONGSHAN", "WALK"]), ["ZHONGSHAN", "WALK"])


class Steady(unittest.TestCase):
    def test_a_shot_under_three_seconds_fails_and_the_floor_only_rises(self):
        e = {"shots": [{"in": 0, "out": 2.9}, {"in": 5, "out": 9}, {"still": "card.png", "dur": 3}]}
        self.assertEqual(len(vlog.hold_problems(e)), 1)
        self.assertEqual(len(vlog.hold_problems({**e, "min_hold_s": 2})), 1)
        self.assertEqual(len(vlog.hold_problems({**e, "min_hold_s": 3.5})), 2)

    def test_an_action_beat_is_exempt_from_the_hold(self):
        e = {"shots": [{"in": 0, "out": 1.95, "tag": "ACTION"}, {"in": 0, "out": 1.95, "tag": "CALM"}]}
        self.assertEqual([p.split()[1] for p in vlog.hold_problems(e)], ["2"])

    @unittest.skipUnless(shutil.which("ffmpeg"), "needs ffmpeg")
    def test_an_out_point_past_the_source_end_fails(self):
        with tempfile.TemporaryDirectory() as d:
            clip = Path(d) / "c.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=160x90:r=30000/1001:d=5.67",
                            "-pix_fmt", "yuv420p", str(clip)], check=True)
            self.assertEqual(vlog.overrun_problems({"shots": [{"src": str(clip), "in": 0, "out": 5.67}]}), [])
            self.assertEqual(len(vlog.overrun_problems({"shots": [{"src": str(clip), "in": 0, "out": 6.0}]})), 1)

    def test_corner_shake_ignores_a_smooth_pan_and_counts_roll(self):
        pan = [(0.5, 0.0, 0.0)] * 50
        self.assertLess(vlog.corner_shake(pan, 25), 0.5)
        jitter = [((-1) ** i * 6.0, 0.0, 0.0) for i in range(50)]
        self.assertGreater(vlog.corner_shake(jitter, 25), vlog.SHAKE_LIMIT_PX)
        roll = [(0.0, 0.0, (-1) ** i * 0.015) for i in range(50)]
        self.assertGreater(vlog.corner_shake(roll, 25), vlog.SHAKE_LIMIT_PX)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("uv"), "needs ffmpeg and uv")
    def test_shake_fails_a_jittered_clip_and_passes_a_steady_one(self):
        with tempfile.TemporaryDirectory() as td:
            base, clips = Path(td) / "base.png", {}
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=s=640x360:d=1,format=gray,geq=lum='random(1)*255',gblur=sigma=2",
                            "-frames:v", "1",
                            str(base)], check=True)
            for name, x in (("steady", "n*0.5"), ("shaky", "20+18*sin(n*2.3)")):
                clips[name] = Path(td) / f"{name}.mp4"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-r", "25", "-t", "5", "-i", str(base),
                                "-vf", f"crop=580:326:x='{x}':y=10,scale=640:360,format=yuv420p", str(clips[name])], check=True)
            e = {"shots": [{"in": 0, "out": 5}]}
            self.assertEqual(vlog.shake_problems(e, clips["steady"], 25, 5)[0], [])
            self.assertEqual(len(vlog.shake_problems(e, clips["shaky"], 25, 5)[0]), 1)

    @needs_ffmpeg
    def test_a_captioned_shot_keeps_every_frame(self):
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "hold.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=640x360:r=30000/1001",
                            "-frames:v", "99", "-pix_fmt", "yuv420p", str(clip)], check=True)
            fps = 30000 / 1001
            s = {"src": str(clip), "in": 0, "out": 98.75 / fps, "audio": 0, "caption": {"text": "The kids found the comfy chairs", "at": 0.4, "dur": 2.5}}
            out = vlog.render_shot(1, s, {"shots": [s]}, 640, 360, fps, Path(td), True)
            n = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_frames", "-show_entries",
                                "stream=nb_read_frames", "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True)
            self.assertEqual(int(n.stdout.strip()), 99)

    @needs_ffmpeg
    def test_loudness_is_one_static_gain_even_when_the_mix_peaks_hot(self):
        def pcm(path, a, b):
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ss", str(a), "-to", str(b), "-ac", "1",
                                  "-ar", "48000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
            x = array.array("h", raw)
            return math.sqrt(sum(v * v for v in x) / len(x))
        with tempfile.TemporaryDirectory() as td:
            mix, out = Path(td) / "mix.wav", Path(td) / "out.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                            "aevalsrc='0.03*sin(2*PI*440*t)+0.97*between(t\\,1\\,1.05)*sin(2*PI*90*t)':s=48000:d=6",
                            str(mix)], check=True)
            meas = vlog.loudnorm_pass(mix, -14, -1.5)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mix), "-af", vlog.linear_loudness(meas, -14, -1.5),
                            str(out)], check=True)
            early = 20 * math.log10(pcm(out, 0.2, 0.8) / pcm(mix, 0.2, 0.8))
            late = 20 * math.log10(pcm(out, 3.0, 5.0) / pcm(mix, 3.0, 5.0))
            self.assertAlmostEqual(early, late, delta=0.3)
            self.assertAlmostEqual(early, -14 - float(meas["input_i"]), delta=0.3)

    @needs_ffmpeg
    def test_short_clip_audio_is_padded_to_the_shot(self):
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "short_audio.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=640x360:r=30000/1001:d=3",
                            "-f", "lavfi", "-i", "sine=d=2.9", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            s = {"src": str(clip), "in": 0, "out": 3.0, "afade_out": 0.6}
            out = vlog.render_shot(1, s, {"shots": [s]}, 640, 360, 30000 / 1001, Path(td), True)
            d = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=duration",
                                "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True)
            self.assertAlmostEqual(float(d.stdout.strip()), 3.0, delta=0.01)

    @needs_ffmpeg
    def test_a_shot_starting_before_zero_joins_without_a_frame_hole(self):
        fps = 30000 / 1001
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            clip = td / "clip.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=4",
                            "-f", "lavfi", "-i", "sine=d=4", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            shots = [{"src": str(clip), "in": -0.00834, "out": 2.99466}, {"src": str(clip), "in": 0.0, "out": 3.003}]
            parts = [vlog.render_shot(i, s, {"shots": shots}, 320, 180, fps, td, True) for i, s in enumerate(shots, 1)]
            start = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=start_time",
                                    "-of", "csv=p=0", str(parts[0])], capture_output=True, text=True, check=True).stdout
            self.assertEqual(float(start), 0.0)
            (td / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
            film = td / "film.mov"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(td / "list.txt"), "-c", "copy",
                            str(film)], check=True)
            pts = sorted(map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts",
                                                  "-of", "csv=p=0", str(film)], capture_output=True, text=True,
                                                 check=True).stdout.split()))
            self.assertEqual({b - a for a, b in zip(pts, pts[1:])}, {pts[1] - pts[0]})

    def test_media_info_takes_the_first_audio_stream_ffmpeg_can_decode(self):
        streams = [{"index": 0, "codec_type": "video", "width": 1920, "height": 1080, "r_frame_rate": "30/1"},
                   {"index": 1, "codec_type": "audio", "codec_name": "apple_apac"},
                   {"index": 2, "codec_type": "audio", "codec_name": "aac"}]
        with mock.patch.object(vlog, "probe", lambda p: {"format": {"duration": "5"}, "streams": streams}), \
                mock.patch.object(vlog, "audio_decoders", lambda: frozenset({"aac"})):
            info = vlog.media_info("IMG_1034.mov")
            self.assertEqual((info["has_audio"], info["audio_index"]), (True, 2))
            self.assertEqual(vlog.audio_map("IMG_1034.mov"), ["-map", "0:2"])
        with mock.patch.object(vlog, "probe", lambda p: {"format": {"duration": "5"}, "streams": streams[:2]}), \
                mock.patch.object(vlog, "audio_decoders", lambda: frozenset({"aac"})):
            self.assertEqual(vlog.media_info("x.mov")["has_audio"], False)

    @needs_ffmpeg
    def test_joined_shots_keep_their_sound_on_their_picture(self):
        fps = 30000 / 1001
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            clip, card = td / "clip.mp4", td / "card.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=12",
                            "-f", "lavfi", "-i", "aevalsrc='(random(0)-0.5)*gt(mod(t*t\\,0.53)\\,0.4)':s=48000:d=12",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=gray:s=320x180", "-frames:v", "1", str(card)],
                           check=True)
            q = lambda frames: (frames - 0.25) / fps  # the 0.25 rule: an out a quarter frame before the next frame
            shots = [{"src": str(clip), "in": 0.0, "out": q(70)}, {"still": True, "src": str(card), "in": 0, "out": q(99)},
                     {"src": str(clip), "in": 3.0, "out": 3.0 + q(80)}, {"still": True, "src": str(card), "in": 0, "out": q(99)},
                     {"src": str(clip), "in": 6.0, "out": 6.0 + q(90)}]
            e = {"shots": shots}
            parts = [vlog.render_shot(i, s, e, 320, 180, fps, td, True) for i, s in enumerate(shots, 1)]
            for s, p in zip(shots, parts):
                n = vlog.shot_frames(float(s["out"]) - float(s["in"]), fps)
                got = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=duration_ts",
                                      "-of", "csv=p=0", str(p)], capture_output=True, text=True, check=True).stdout.strip()
                self.assertEqual(int(got), vlog.shot_samples(n, fps))
            (td / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
            film = td / "film.mov"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(td / "list.txt"), "-c", "copy",
                            str(film)], check=True)
            fails, rows = vlog.av_sync_problems(e, film, fps, limit_ms=5)
            self.assertEqual([r["shot"] for r in rows], [1, 3, 5])
            self.assertEqual(fails, [])

    @needs_ffmpeg
    def test_a_cut_between_two_shots_of_steady_sound_has_no_v_dip(self):
        fps = 30000 / 1001
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            clip = td / "noise.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=8",
                            "-f", "lavfi", "-i", "anoisesrc=a=0.2:d=8", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)],
                           check=True)

            def film(shots, name):
                e = {"shots": shots}
                parts = [vlog.render_shot(i, s, e, 320, 180, fps, td / name, True) for i, s in enumerate(shots, 1)]
                (td / f"{name}.txt").write_text("".join(f"file '{p}'\n" for p in parts))
                joined, wav = td / f"{name}.mov", td / f"{name}.wav"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(td / f"{name}.txt"),
                                "-c", "copy", str(joined)], check=True)
                inputs, fc = vlog.insert_mix(vlog.join_fills(e, fps), 1, "0:a", None)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(joined), *inputs, "-filter_complex",
                                fc + "[mix]anull[o]", "-map", "[o]", str(wav)], check=True)
                return e, wav

            for name in ("old", "new"):
                (td / name).mkdir()
            old = [{"src": str(clip), "in": 0.5, "out": 2.5, "afade_in": 0.04, "afade_out": 0.06, "join_fill": False},
                   {"src": str(clip), "in": 4.0, "out": 6.0, "afade_in": 0.04, "afade_out": 0.06, "join_fill": False}]
            e, wav = film(old, "old")
            self.assertEqual(vlog.join_fills(e, fps), [])
            before = vlog.join_steps(wav, vlog.shot_starts(e, fps)[1:])[0][1]
            self.assertGreater(before, 8)  # steady noise; louder-before-the-cut footage tips this over 10
            self.assertEqual(len(vlog.join_step_problems(e, wav, fps, limit_db=8)), 1)
            new = [{"src": str(clip), "in": 0.5, "out": 2.5}, {"src": str(clip), "in": 4.0, "out": 6.0}]
            e, wav = film(new, "new")
            fill = vlog.join_fills(e, fps)
            self.assertEqual([(f["ss"], f["at"]) for f in fill], [(4.0, round(vlog.shot_starts(e, fps)[1], 4))])
            after = vlog.join_steps(wav, vlog.shot_starts(e, fps)[1:])[0][1]
            self.assertLess(after, before - 4, (before, after))
            self.assertEqual(vlog.join_step_problems(e, wav, fps, limit_db=8), [])

    def test_join_fills_skip_stills_mutes_speed_and_cuts_already_covered(self):
        fps = 25.0
        clip = {"src": "c.mp4", "in": 0, "out": 2}
        shots = [clip, {"still": True, "src": "card.png", "in": 0, "out": 3}, dict(clip),
                 dict(clip, mute=[[0.0, 1.0]]), dict(clip, speed=0.5), dict(clip, audio=0), dict(clip, audio=0.5), dict(clip),
                 dict(clip, afade_in=0.5)]
        e = {"shots": shots, "inserts": [{"src": "x.wav", "ss": 0, "dur": 0.2, "at": 16.95}]}
        got = vlog.join_fills(e, fps, has_audio=lambda src: True)
        self.assertEqual(got, [])
        self.assertEqual(vlog.join_fills(dict(e, join_fill=False), fps, has_audio=lambda src: True), [])
        plain = {"shots": [clip, dict(clip), dict(clip, audio=0.5)]}
        got = vlog.join_fills(plain, fps, has_audio=lambda src: True)
        self.assertEqual([(f["at"], f["gain_db"]) for f in got], [(2.0, -4.0), (4.0, -10.02)])

    def test_no_join_fill_out_of_a_silent_shot(self):
        clip = {"src": "c.mp4", "in": 0, "out": 2}
        for silent in ({"still": True, "src": "card.png", "in": 0, "out": 3}, dict(clip, card=True), dict(clip, audio=0)):
            e = {"shots": [silent, dict(clip)]}
            self.assertEqual(vlog.join_fills(e, 25.0, has_audio=lambda src: True), [], silent)

    @needs_ffmpeg
    def test_the_join_check_stops_when_it_cannot_read_the_sound(self):
        with self.assertRaises(SystemExit):
            vlog.join_steps(Path("/nonexistent/film.mp4"), [1.0])

    @needs_ffmpeg
    def test_a_shot_cut_between_source_frames_starts_on_its_first_frame(self):
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "c.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=6",
                            "-f", "lavfi", "-i", "sine=d=6", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            s = {"src": str(clip), "in": 1.035, "out": 3.035}
            out = vlog.render_shot(1, s, {"shots": [s]}, 320, 180, 25.0, Path(td), True)
            pts = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time",
                                  "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True).stdout.split()
            self.assertEqual(min(float(t) for t in pts), 0.0)
            self.assertEqual(len(pts), vlog.shot_frames(2.0, 25.0))

    @needs_ffmpeg
    def test_a_mute_is_silent_and_eased_into(self):
        import array
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "c.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=25:d=4",
                            "-f", "lavfi", "-i", "sine=f=440:d=4", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le",
                            str(clip.with_suffix(".mov"))], check=True)
            s = {"src": str(clip.with_suffix(".mov")), "in": 0.5, "out": 3.5, "mute": [[1.5, 2.0]]}
            out = vlog.render_shot(1, s, {"shots": [s]}, 320, 180, 25.0, Path(td), True)
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(out), "-map", "0:a", "-ac", "1", "-ar", "48000",
                                  "-f", "s16le", "-"], capture_output=True, check=True).stdout
            a = array.array("h", raw)
            level = lambda t0, t1: max(abs(x) for x in a[int(t0 * 48000):int(t1 * 48000)])
            self.assertLess(level(1.03, 1.47), 40)
            full = level(0.3, 0.6)
            self.assertLess(level(0.92, 0.96), 0.8 * full)
            self.assertGreater(level(0.92, 0.96), 0.1 * full)

    def test_the_bed_is_let_up_one_release_before_each_mute(self):
        e = {"shots": [{"in": 10.0, "out": 12.0}, {"in": 145.4, "out": 151.0, "mute": [[148.1, 149.7]]}]}
        spans = vlog.film_mutes(e, 25.0)
        self.assertEqual([(round(a, 3), round(b, 3)) for a, b in spans], [(4.7, 6.3)])
        self.assertIn("(4.100-t-0.001)", vlog.bed_lift(spans, 600))
        self.assertEqual(vlog.bed_lift([], 600), "")

    @needs_ffmpeg
    def test_a_shot_longer_than_its_clip_holds_the_last_frame(self):
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "c.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=2",
                            "-f", "lavfi", "-i", "sine=d=2", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            s = {"src": str(clip), "in": 0, "out": 2.01}
            fps = vlog.video_rate(29.97)
            out = vlog.render_shot(1, s, {"shots": [s]}, 320, 180, fps, Path(td), True)
            pts = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts",
                                  "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True).stdout.split()
            self.assertEqual(len(pts), vlog.shot_frames(2.01, fps))

    @needs_ffmpeg
    def test_a_29_97_film_is_written_at_30000_1001(self):
        self.assertEqual(vlog.video_rate(29.97), 30000 / 1001)
        self.assertEqual(vlog.video_rate(25), 25.0)
        with tempfile.TemporaryDirectory() as td:
            clip = Path(td) / "c.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=30000/1001:d=4",
                            "-f", "lavfi", "-i", "sine=d=4", "-pix_fmt", "yuv420p", "-c:a", "aac", str(clip)], check=True)
            s = {"src": str(clip), "in": 0, "out": 3.0}
            out = vlog.render_shot(1, s, {"shots": [s]}, 320, 180, vlog.video_rate(29.97), Path(td), True)
            rate = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate",
                                   "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True).stdout.strip()
            self.assertEqual(rate, "30000/1001")

    def test_the_waveform_lag_reads_a_rhythmic_sound_exactly(self):
        import random
        rng = random.Random(7)
        rate, pad = 8000, 60
        beat = [rng.uniform(-1, 1) if (k // 400) % 4 == 0 else 0.0 for k in range(rate * 2)]  # bursts every 0.2 s
        shot = beat[2000:2000 + rate]
        for early_ms in (-33, 0, 17):
            start = 2000 + early_ms * 8 - pad * 8
            film = beat[start:start + rate + 2 * pad * 8]
            self.assertEqual(vlog._wave_lag(film, shot, pad)[0], -early_ms)

    @needs_ffmpeg
    def test_an_insert_plays_at_its_film_time_and_ducks_the_bed(self):
        def levels(fc, inputs):
            raw = subprocess.run(["ffmpeg", "-v", "error", *inputs, "-filter_complex", fc + "[mix]anull[out]", "-map", "[out]",
                                  "-t", "4", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
            x = [int.from_bytes(raw[i:i + 2], "little", signed=True) for i in range(0, len(raw), 2)]
            return [max(abs(v) for v in x[k * 2000:(k + 1) * 2000]) for k in range(16)]
        with tempfile.TemporaryDirectory() as td:
            line, cam = Path(td) / "line.wav", Path(td) / "cam.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=440:d=3", str(line)], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=220:d=4", str(cam)], check=True)
            ins = [{"src": str(line), "ss": 0.5, "dur": 1.0, "at": 2.0, "cam_duck": {"from": 2.0, "to": 3.0, "db": -20}}]
            # no bed: the line plays only at 2.0-3.0 s of the film
            inputs, fc = vlog.insert_mix(ins, 1, "c", None)
            lv = levels("[0:a]volume=0[c];" + fc, ["-i", str(cam), *inputs])
            self.assertLess(max(lv[:8] + lv[12:]), 50)
            self.assertGreater(min(lv[8:12]), 3000)
            # the camera sound is ducked 20 dB under the line
            cam_only = [dict(ins[0], gain_db=-120)]
            inputs, fc = vlog.insert_mix(cam_only, 1, "0:a", None)
            lv = levels(fc, ["-i", str(cam), *inputs])
            self.assertLess(max(lv[9:11]), lv[2] / 5)
            # with a bed label the bed is mixed in and ducked by mus_duck
            ins[0]["mus_duck"] = {"from": 2.0, "to": 3.0, "db": -20}
            inputs, fc = vlog.insert_mix(ins, 1, "c", "m")
            self.assertIn("amix=inputs=3", fc)
            self.assertIn("[m]volume=eval=frame", fc)

    @needs_ffmpeg
    def test_a_slide_past_the_picture_fails_and_a_dark_sky_does_not(self):
        with tempfile.TemporaryDirectory() as td:
            sky, slid = Path(td) / "sky.mp4", Path(td) / "slid.mp4"
            scene = "color=s=640x360:d=3,format=gray,geq=lum='if(lt(Y,90),4+random(1)*20,140)'"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", scene, "-pix_fmt", "yuv420p", str(sky)], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", scene,
                            "-vf", "crop=640:320:0:40,pad=640:360:0:0:black", "-pix_fmt", "yuv420p", str(slid)], check=True)
            e = {"shots": [{"in": 0, "out": 3}]}
            self.assertEqual(vlog.edge_problems(e, sky), [])
            self.assertEqual(len(vlog.edge_problems(e, slid)), 1)


class Level(unittest.TestCase):
    def shot(self, **kw):
        return {"src": "VID_20261128_193159_00_091.mp4", "in": 0, "out": 5, **kw}

    def test_measured_tilt_less_roll_within_two_degrees(self):
        ok = self.shot(tilt_deg=19.8, view={"roll": -19.8})
        leans = self.shot(tilt_deg=22.8)
        probs = vlog.level_problems({"shots": [ok, leans]})
        self.assertEqual(len(probs), 1)
        self.assertIn("shot 2", probs[0])
        self.assertIn("-22.8", probs[0])

    def test_unmeasured_insta360_clip_fails(self):
        self.assertIn("not measured", vlog.level_problems({"shots": [self.shot()]})[0])

    def test_a_shot_gravity_cannot_measure_needs_a_hand_reading(self):
        phone = {"src": "IMG_0806.MOV", "in": 0, "out": 5}
        baked = {"src": "c14.mp4", "in": 0, "out": 4}
        sphere = {"src": "VID_20261128_065454_00_084.insv", "in": 0, "out": 5}
        for s in (phone, baked, sphere, self.shot(tilt_deg=None)):
            self.assertIn("level not read", vlog.level_problems({"shots": [s]})[0])
        read = dict(baked, level_read={"deg": -0.4, "on": "the rail posts at 0.5, 2.0, 3.5 s"})
        leaning = dict(baked, level_read={"deg": 21.0, "on": "the rail posts"})
        nowhere = dict(baked, level_read={"deg": 0.0})
        tool = dict(baked, level_read={"deg": 0.0, "on": "measured by the stab360 gravity sensor"})
        self.assertIn("comes from a tool", vlog.level_problems({"shots": [tool]})[0])
        self.assertEqual(vlog.level_problems({"shots": [read]}), [])
        self.assertIn("leans +21.0", vlog.level_problems({"shots": [leaning]})[0])
        self.assertIn("level not read", vlog.level_problems({"shots": [nowhere]})[0])
        self.assertEqual(vlog.level_problems({"shots": [dict(phone, still=True)]}), [])

    def test_levelled_window_keeps_1920_source_px_on_4k(self):
        info = {"width": 3840, "height": 2160}
        self.assertGreaterEqual(vlog.kept_source_px(info, {"roll": -19.8}, "x5", 1920, 1080), 1920)
        self.assertLess(vlog.kept_source_px(info, {"roll": -40}, "x5", 1920, 1080), 1920)
        self.assertEqual(vlog.min_kept_px(3840), 1920)
        self.assertEqual(vlog.min_kept_px(1920), 1777)
        cut = self.shot(tilt_deg=40, view={"roll": -40}, kept_px=1500, kept_min_px=1920)
        self.assertIn("keeps 1500", vlog.level_problems({"shots": [cut]})[0])

    def test_no_shot_upscales_its_source_past_four_thirds(self):
        infos = {"k.mp4": {"width": 3840, "height": 2160}, "p.mov": {"width": 1080, "height": 1920},
                 "v.insv": {"width": 2880, "height": 2880}, "b.mp4": {"width": 1920, "height": 1080}}

        def probs(*shots, **edit):
            return vlog.resolution_problems({"shots": list(shots), **edit}, infos)

        flat = {"src": "k.mp4", "in": 0, "out": 6}
        portrait = {"src": "p.mov", "in": 0, "out": 4}
        punch = dict(flat, view={"zoom": 3.0})
        insv = {"src": "v.insv", "in": 0, "out": 6, "view": {"fov": 95}}
        push = {"src": "v.insv", "in": 0, "out": 2, "view": {"fov": 95, "fov_end": 90}}
        self.assertEqual(probs(flat, portrait, push), [])
        self.assertIn("holds 1280 real px", probs(punch)[0])
        self.assertIn("holds 1368 real px", probs(insv)[0])
        self.assertIn("shot 1", probs(dict(push, out=6))[0])
        self.assertIn("aim wider or cut", probs({"src": "b.mp4", "in": 0, "out": 4, "view": {"zoom": 1.5}})[0])
        self.assertEqual(probs(insv, min_real_px=1300), [])

    def test_turn_counts_the_display_matrix_then_view_rotate(self):
        self.assertEqual(vlog.turn_cw({"rotation": 270}, {}), 90)
        self.assertEqual(vlog.turn_cw({"rotation": 270}, {"rotate": -90}), 0)
        self.assertEqual(vlog.turn_cw({"rotation": 0}, {"rotate": 90}), 90)

    @unittest.skipUnless(importlib.util.find_spec("numpy"), "needs numpy")
    def test_tilt_from_gravity(self):
        import numpy as np
        sys.modules.setdefault("telemetry_parser", mock.MagicMock())
        import tilt
        up = np.array([[np.sin(np.radians(20)), np.cos(np.radians(20)), 0.0]])
        self.assertAlmostEqual(float(tilt.tilt_deg(up, 0)[0]), 20.0, places=3)
        self.assertAlmostEqual(float(tilt.tilt_deg(up, 90)[0]), 110.0, places=3)
        self.assertAlmostEqual(float(tilt.tilt_deg(up, -90)[0]), -70.0, places=3)


class MusicBed(unittest.TestCase):
    def wav(self, path, amps):
        import math as m
        import wave
        with wave.open(str(path), "w") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(8000)
            f.writeframes(b"".join(int(a * 32767 * m.sin(i / 3)).to_bytes(2, "little", signed=True)
                                    for a in amps for i in range(4000)))

    def test_bed_gap_is_measured_and_a_loud_bed_fails(self):
        with tempfile.TemporaryDirectory() as d:
            cam, bed = Path(d) / "cam.wav", Path(d) / "bed.wav"
            self.wav(cam, [0.3] * 8 + [0.0] * 2)       # camera sound, then a silent gap
            self.wav(bed, [0.03] * 8 + [0.3] * 2)      # 20 dB under, then rising in the gap
            got = vlog.bed_levels(cam, bed)
            self.assertAlmostEqual(got["under_camera_db"], 20.0, delta=0.5)
            self.assertEqual(got["windows"], 8)
            self.assertEqual(vlog.bed_problems({"music_bed": got}), [])
            self.wav(bed, [0.15] * 10)                 # 6 dB under: leads
            probs = vlog.bed_problems({"music_bed": vlog.bed_levels(cam, bed)})
            self.assertEqual(len(probs), 2)
            self.assertIn("gain_db", probs[0])

    def test_voices_are_the_transcript_speech_when_there_is_any(self):
        with tempfile.TemporaryDirectory() as d:
            cam, bed = Path(d) / "cam.wav", Path(d) / "bed.wav"
            self.wav(cam, [0.3] * 10)                  # flat road noise all through
            self.wav(bed, [0.015] * 2 + [0.1] * 8)     # 26 dB under the talk at 0-1 s, 10 dB under the rest
            noise = vlog.bed_levels(cam, bed)
            self.assertEqual(noise["voices_from"], "loudest fifth")
            got = vlog.bed_levels(cam, bed, [(0.0, 1.0)])
            self.assertEqual(got["voices_from"], "transcript")
            self.assertAlmostEqual(got["under_voices_db"], 26.0, delta=0.5)
            self.assertAlmostEqual(got["under_camera_db"], 9.5, delta=0.6)
            self.assertEqual(vlog.bed_problems({"music_bed": got}), [])


class ReviewerScore(unittest.TestCase):
    def test_reads_the_first_score(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "x.qa.md"
            self.assertIsNone(vlog.qa_score(p))
            p.write_text("Score: 8/10, blocked on level. Shot 15 leans past 2 degrees; 9/10 needs it fixed.")
            self.assertEqual(vlog.qa_score(p), 8.0)
            p.write_text("no number here")
            self.assertIsNone(vlog.qa_score(p))


class Picture(unittest.TestCase):
    def test_wide_360_view_is_refused(self):
        e = {"shots": [{"view": {"fov": 110}}, {"view": {"fov": 85, "fov_end": 100}}, {"view": {"type": "tiny-planet", "fov": 160}}]}
        self.assertEqual(len(vlog.fov_problems(e)), 2)
        self.assertEqual(vlog.fov_problems({"shots": [{"view": {"fov": 85}}]}), [])

    @needs_pil
    def test_upright_turns_a_photo_by_its_exif_orientation(self):
        from PIL import Image
        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / "p.jpg"
            ex = Image.Exif()
            ex[0x0112] = 6
            Image.new("RGB", (40, 30)).save(src, exif=ex)
            with Image.open(vlog.upright(src, Path(td))) as im:
                self.assertEqual(im.size, (30, 40))
            plain = Path(td) / "q.jpg"
            Image.new("RGB", (40, 30)).save(plain)
            self.assertEqual(vlog.upright(plain, Path(td)), plain)

    def test_pose_at_follows_a_pan_and_a_track(self):
        pan = {"yaw": 0, "yaw_end": 90, "pitch": -10, "fov": 85}
        self.assertEqual(vlog.pose_at(pan, 0, 4)["yaw"], 0)
        self.assertAlmostEqual(vlog.pose_at(pan, 2, 4)["yaw"], 45)
        self.assertEqual(vlog.pose_at(pan, 4, 4)["yaw"], 90)
        self.assertNotIn("yaw_end", vlog.pose_at(pan, 2, 4))
        tr = {"track": [[0, 170, 0], [2, -170, 0]], "fov": 85}
        self.assertAlmostEqual(vlog.pose_at(tr, 1, 2)["yaw"], 180)

    def test_stitched_builds_the_command_once_and_caches_it(self):
        calls = []
        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / "VID_x.insv"
            src.write_bytes(b"x")
            home = Path(td) / "home"

            def fake_run(cmd, **kw):
                calls.append(cmd)
                Path(cmd[cmd.index(str(vlog.STITCH)) + 4]).write_bytes(b"mp4")

            with mock.patch.object(vlog, "run", fake_run), \
                    mock.patch.object(vlog, "media_info", lambda p: {}), \
                    mock.patch.object(vlog, "projection_of", lambda i, p: "insv"), \
                    mock.patch.object(vlog.shutil, "which", lambda n: "/usr/bin/" + n), \
                    mock.patch.object(vlog.Path, "home", lambda: home):
                shot = {"src": str(src), "in": 90, "out": 96}
                view = {"yaw": -100, "pitch": -30, "fov": 95, "stitch": "flow", "lens_fov": 195}
                a = vlog.stitched(shot, view, 1920, 1080, 25)
                b = vlog.stitched(shot, view, 1920, 1080, 25)
                c = vlog.stitched(shot, {**view, "yaw": -90}, 1920, 1080, 25)
            self.assertEqual(a, b)
            self.assertNotEqual(a, c)
            self.assertEqual(len(calls), 2)
            cmd = calls[0]
            self.assertEqual(cmd[cmd.index("--yaw") + 1], "-100.0")
            self.assertEqual(cmd[cmd.index("--lens-fov") + 1], "195.0")
            with mock.patch.object(vlog, "projection_of", lambda i, p: "insv"), \
                    mock.patch.object(vlog, "media_info", lambda p: {}):
                with self.assertRaises(SystemExit):
                    vlog.stitched(shot, {**view, "yaw_end": 0}, 1920, 1080, 25)

    def test_subject_problems_cut_subject_and_short_sign(self):
        cut = {"people": 1, "sign": 0, "object": 0}
        whole = {"people": 0, "sign": 0, "object": 0}
        rep = {"shots": {
            "1": {"samples": [{"t": 0, "cut": cut, "words": 0}, {"t": 1, "cut": cut, "words": 0}]},
            "2": {"samples": [{"t": 0, "cut": cut, "words": 0}, {"t": 1, "cut": whole, "words": 0}]},
            "3": {"samples": [{"t": 0, "cut": whole, "words": 9}]}}}
        e = {"shots": [{"in": 0, "out": 2}, {"in": 0, "out": 2}, {"in": 0, "out": 3, "subject": "sign"}]}
        probs = vlog.subject_problems(e, rep)
        self.assertEqual([p.split(":")[0] for p in probs], ["shot 1", "shot 3"])
        for place in ({"subject": "place"},
                      {"edge_checked": "a stranger at the next table; the family is whole (qa, craft)"}):
            e["shots"][0] = {"in": 0, "out": 2, **place}
            self.assertEqual([p.split(":")[0] for p in vlog.subject_problems(e, rep)], ["shot 3"])
        e["shots"][0] = {"in": 0, "out": 2, "landmark": "the old street"}  # a landmark alone keeps the people check
        self.assertEqual([p.split(":")[0] for p in vlog.subject_problems(e, rep)], ["shot 1", "shot 3"])
        self.assertIn("4.7 s", probs[1])

    def test_edge_cuts_sees_a_face_past_the_edge_in_the_wider_look(self):
        wide = {"faces": [[0.8, 0.4, 0.1, 0.1]], "people": [], "text": [], "objects": []}
        around = vlog.in_view(wide, 2.0)  # 0.8-0.9 in the wide look is 1.1-1.3 in the view: outside it
        self.assertEqual(vlog.edge_cuts({}, around)["people"], 0)
        wide["faces"] = [[0.7, 0.4, 0.1, 0.1]]  # 0.9-1.1: half out
        self.assertEqual(vlog.edge_cuts({}, vlog.in_view(wide, 2.0))["people"], 1)
        self.assertEqual(vlog.edge_cuts({"people": [[0.3, 0.5, 0.2, 0.6]]})["people"], 0)  # body out at the bottom

    def test_fit_step_aims_at_the_boxes_and_sizes_the_view(self):
        v = vlog.fit_step({"yaw": 0, "pitch": 0, "fov": 90}, [[0.7, 0.4, 0.2, 0.2]])
        self.assertGreater(v["yaw"], 20)
        self.assertLessEqual(v["fov"], vlog.MAX_FOV)

    @needs_ffmpeg
    def test_seam_problems_flags_a_view_on_the_lens_join(self):
        e = {"shots": [{"view": {"yaw": -110, "pitch": -30, "fov": 95}},  # the Duc flies 1:08 view
                       {"view": {"yaw": 0, "pitch": -30, "fov": 95}},
                       {"view": {"yaw": 170, "fov": 85, "yaw_end": 120}},
                       {"view": {"x": 0.5}},
                       {"view": {"fov": 85, "yaw_end": -90}}]}
        self.assertEqual([p.split(":")[0] for p in vlog.seam_problems(e)], ["shot 1", "shot 3", "shot 5"])

    def test_non_square_pixels(self):
        portrait = {"width": 1920, "height": 1080, "sar": (81, 256)}
        self.assertIn("scale=trunc(iw*81/256/2)*2:ih,setsar=1", vlog.square_pixels(portrait))
        self.assertTrue(vlog.is_portrait(portrait))
        self.assertEqual(vlog.square_pixels({"width": 1920, "height": 1080, "sar": (1, 1)}), "")
        self.assertFalse(vlog.is_portrait({"width": 1920, "height": 1080, "sar": (1, 1)}))
        self.assertTrue(vlog.is_portrait({"width": 1920, "height": 1080, "sar": (1, 1)}, {"rotate": 90}))
        self.assertIn("gblur", vlog.view_filter({}, "flat", 1920, 1080, portrait=True))
        self.assertNotIn("gblur", vlog.view_filter({"fit": "crop"}, "flat", 1920, 1080, portrait=True))
        rolled = vlog.view_filter({"roll": 10}, "flat", 1920, 1080, portrait=True)
        self.assertLess(rolled.index("rotate="), rolled.index("crop=w='iw/"))

    def test_style_block(self):
        vlog.use_style({"style": {"text": "#F6F1E7", "badge": "#E8553D"}})
        self.assertEqual(vlog.rgb(vlog.STYLE["text"]), (246, 241, 231))
        self.assertEqual(vlog.rgb(vlog.STYLE["badge"], 255), (232, 85, 61, 255))
        self.assertEqual(vlog.STYLE["accent"], "#FFD666")
        vlog.use_style({})

    def test_camera_holder_screen_time(self):
        shot = lambda d, h=False: {"in": 0, "out": d, **({"holder": True} if h else {})}
        e = {"shots": [shot(3, True), shot(30), shot(3, True), shot(30), shot(30)]}
        self.assertEqual(vlog.holder_problems(e), [])
        e["shots"][1] = shot(3, True)
        self.assertTrue(any("in a row" in p for p in vlog.holder_problems(e)))
        e = {"shots": [shot(4, True), shot(1), shot(4, True), shot(1), shot(4, True), shot(10)]}
        self.assertTrue(any("on screen 12.0 s" in p for p in vlog.holder_problems(e)))
        self.assertTrue(vlog.holder_problems({"shots": [], "thumbnail": {"holder": True}}))

    def test_the_edit_lens_never_reaches_a_card(self):
        e = {"lens": "x5"}
        self.assertEqual(vlog.shot_lens({"src": "a.mp4"}, e), "x5")
        self.assertIsNone(vlog.shot_lens({"src": "cards/route.clip.mp4", "card": True}, e))
        self.assertIsNone(vlog.shot_lens({"still": "map.png"}, e))
        self.assertEqual(vlog.shot_lens({"src": "b.mp4", "lens": None}, e), None)
        self.assertEqual(vlog.shot_lens({"src": "b.mp4", "card": True, "lens": "x5"}, e), "x5")

    def test_card_problems_flags_an_unmarked_card_clip_under_the_edit_lens(self):
        vlog.use_style({})
        shot = {"src": "/w/cards/title-route.clip.mp4", "in": 0, "out": 4}
        self.assertIn("looks like a rendered card", " | ".join(vlog.card_problems({"lens": "x5", "shots": [shot]})))
        for ok in ({"lens": "x5", "shots": [dict(shot, card=True)]}, {"lens": "x5", "shots": [dict(shot, lens=None)]},
                   {"shots": [shot]}, {"lens": "x5", "shots": [{"src": "/f/VID_093.mp4", "in": 0, "out": 4}]}):
            self.assertNotIn("rendered card", " | ".join(vlog.card_problems(ok)))

    def test_meter_window_leaves_out_the_film_fades(self):
        e = {"fade_s": 0.8, "ending": {"picture_fade": 2.0}}
        self.assertEqual(vlog.meter_window(e, 0.0, 5.0, 20.0), (0.8, 4.8))
        self.assertEqual(vlog.meter_window(e, 15.0, 20.0, 20.0), (15.2, 18.0))
        self.assertEqual(vlog.meter_window(e, 5.0, 10.0, 20.0), (5.2, 9.8))

    def test_lens_filter(self):
        self.assertEqual(vlog.lens_filter(None, 1920, 1080), "")
        self.assertIn("lenscorrection", vlog.lens_filter("x5", 1920, 1080))
        self.assertIn("k1=0.2", vlog.lens_filter({"k1": 0.2, "k2": 0.0, "crop": 1.2}, 1920, 1080))



class FreeSpace(unittest.TestCase):
    def test_guard(self):
        with mock.patch.object(vlog.shutil, "disk_usage", return_value=mock.Mock(free=5e9)):
            self.assertTrue(vlog.space_problems([Path("/")]))
        with mock.patch.object(vlog.shutil, "disk_usage", return_value=mock.Mock(free=500e9)):
            self.assertEqual(vlog.space_problems([Path("/")]), [])


class MapCard(unittest.TestCase):
    def test_minor_roads_layer_is_fetched_only_when_the_card_asks(self):
        import mapcard
        asked = []
        with tempfile.TemporaryDirectory() as d, mock.patch.object(
                mapcard, "http", side_effect=lambda url, data: asked.append(data) or b'{"elements": []}'), \
                mock.patch.object(mapcard, "LAYER_PAUSE_S", 0):
            mapcard.fetch_osm((22.99, 120.19, 23.0, 120.21), Path(d) / "a.osm.json")
            self.assertFalse(any(b"tertiary" in q for q in asked))
            mapcard.fetch_osm((22.99, 120.19, 23.0, 120.21), Path(d) / "a.osm.json", minor_roads=True)
            self.assertTrue(any(b"tertiary" in q for q in asked))
            self.assertEqual(mapcard.kind_of({"highway": "tertiary"}), "road_minor")


class CaptionScript(unittest.TestCase):
    def test_a_chinese_name_runs_in_its_own_font(self):
        self.assertEqual(vlog.runs("Fu Tai Table 福泰飯桌 rice"),
                         [(False, "Fu Tai Table "), (True, "福泰飯桌 "), (False, "rice")])
        self.assertEqual(vlog.runs("Flying home"), [(False, "Flying home")])

    def test_caption_gap_can_be_lowered_for_one_shot(self):
        e = {"shots": [{"src": "a.mp4", "in": 0, "out": 6, "title": "T"},
                       {"src": "b.mp4", "in": 0, "out": 4, "caption": {"text": "3 Dec", "at": 0.5, "dur": 2}},
                       {"src": "c.mp4", "in": 0, "out": 4, "caption": {"text": "4 Dec", "at": 0.5, "dur": 2}}]}
        self.assertTrue(any("apart" in p for p in vlog.card_problems(e)))
        e["shots"][2]["caption_gap_s"] = 1
        self.assertFalse(any("apart" in p for p in vlog.card_problems(e)))


if __name__ == "__main__":
    unittest.main()
