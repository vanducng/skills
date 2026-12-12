#!/usr/bin/env python3
"""travel-vlog: the fragile steps of turning a day of camera footage into short videos.

  vlog.py index  <clip>... --out DIR [--every 10] [--clock-offset-hours 0]
  vlog.py name   <stem>  [--title "..."]
  vlog.py render <edit.json> [--draft]
  vlog.py thumb  <edit.json>
  vlog.py transcribe <clip>... --out DIR
  vlog.py sound  <edit.json> [--names NAME...]
  vlog.py level  <edit.json> [--apply]
  vlog.py verify <edit.json>
  vlog.py sheet  <video> --out SHEET.jpg [--every 5]

Originals are only read. Every output gets a recipe .json beside it.
Needs ffmpeg/ffprobe (with v360, loudnorm, sidechaincompress) and Pillow.
"""
from __future__ import annotations

import argparse
import array
import datetime as dt
import functools
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ending  # noqa: E402

STEM_RE = re.compile(r"^(?P<series>[a-z0-9]{2,8})-d(?P<day>\d{2})-(?P<nn>\d{2})-(?P<slug>[a-z0-9]+(?:-[a-z0-9]+)*)$")
TITLE_RE = re.compile(r"^.+ · Day \d{1,2} · .+$")
CLIP_TIME_RE = re.compile(r"(?P<d>\d{8})_(?P<t>\d{6})_\d{2}_(?P<n>\d{3})")
FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial Black.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/Library/Fonts/Arial Black.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
]
THUMB_W, THUMB_H, THUMB_MAX_BYTES = 1280, 720, 2 * 1024 * 1024


def die(msg: str, code: int = 2) -> None:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(code)


def run(cmd: list[str], capture: bool = False) -> subprocess.CompletedProcess:
    p = subprocess.run(cmd, stdout=subprocess.PIPE if capture else subprocess.DEVNULL,
                       stderr=subprocess.PIPE, text=not capture or None)
    if p.returncode != 0:
        err = p.stderr if isinstance(p.stderr, str) else p.stderr.decode(errors="replace")
        die(f"{cmd[0]} failed ({p.returncode}): {err.strip()[-1500:]}")
    return p


def ffmpeg(args: list[str]) -> None:
    run(["ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "error", "-y", *args])


def probe(path: str | Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)],
                         capture_output=True, text=True)
    if out.returncode != 0:
        die(f"ffprobe cannot read {path}: {out.stderr.strip()}")
    return json.loads(out.stdout)


@functools.cache
def audio_decoders() -> frozenset[str]:
    """Audio codecs this ffmpeg can decode. An iPhone .mov can carry Apple's spatial audio (apple_apac) as its
    first audio stream; ffmpeg has no decoder for it, so the shot must use the AAC stream beside it."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-decoders"], capture_output=True, text=True)
    if p.returncode != 0:
        die(f"ffmpeg -decoders failed ({p.returncode}): {p.stderr.strip()}")
    rows = (ln.split() for ln in p.stdout.splitlines())
    return frozenset(r[1] for r in rows if len(r) > 1 and r[0].startswith("A"))


def audio_map(src: str | Path) -> list[str]:
    """ffmpeg arguments that read a clip's decodable audio stream (see `audio_decoders`), not ffmpeg's own pick."""
    idx = media_info(src)["audio_index"]
    return ["-map", f"0:{idx}"] if idx is not None else []


def media_info(path: str | Path) -> dict:
    j = probe(path)
    v = next((s for s in j["streams"] if s.get("codec_type") == "video"), None)
    a = next((s for s in j["streams"] if s.get("codec_type") == "audio" and s.get("codec_name") in audio_decoders()),
             None)
    info = {"path": str(path), "duration": float(j["format"].get("duration", 0) or 0),
            "has_audio": a is not None, "audio_index": a["index"] if a else None,
            "video_streams": sum(1 for s in j["streams"] if s.get("codec_type") == "video")}
    if v:
        num, den = (v.get("avg_frame_rate") or v.get("r_frame_rate") or "0/1").split("/")
        sn, sd = (v.get("sample_aspect_ratio") or "1:1").replace("0:1", "1:1").split(":")
        rot = next((int(float(sd_.get("rotation", 0))) for sd_ in v.get("side_data_list", []) if "rotation" in sd_), 0)
        w, h = int(v["width"]), int(v["height"])
        # ffmpeg applies a display-matrix rotation on input, so filters see the rotated size.
        if rot % 180:
            w, h, sn, sd = h, w, sd, sn
        info.update(width=w, height=h, codec=v.get("codec_name"), rotation=rot % 360,
                    fps=round(float(num) / float(den or 1), 3) if float(den or 1) else 0.0,
                    sar=(int(sn), int(sd) or 1))
    return info


def square_pixels(info: dict) -> str:
    """Resample non-square pixels to square ones: a portrait clip stored squeezed in a 16:9 grid (SAR 81:256) is
    really 608x1080, and filters that read iw/ih would stretch it 3.2x wide."""
    n, d = info.get("sar", (1, 1))
    return "" if n == d else f"scale=trunc(iw*{n}/{d}/2)*2:ih,setsar=1,"


def is_portrait(info: dict, view: dict | None = None) -> bool:
    n, d = info.get("sar", (1, 1))
    w, h = info.get("width", 0) * n / d, info.get("height", 0)
    if int((view or {}).get("rotate", 0)) % 180:
        w, h = h, w
    return bool(h) and w < h


def projection_of(info: dict, path: str) -> str:
    """dfisheye for a dual-fisheye frame (360 proxy: two circles side by side), else flat."""
    if path.lower().endswith(".insv"):
        return "insv"
    w, h = info.get("width", 0), info.get("height", 0)
    return "dfisheye" if h and abs(w / h - 2.0) < 0.01 else "flat"


def clip_clock(path: str, offset_hours: float) -> dict:
    m = CLIP_TIME_RE.search(Path(path).name)
    if not m:
        return {}
    cam = dt.datetime.strptime(m["d"] + m["t"], "%Y%m%d%H%M%S")
    local = cam + dt.timedelta(hours=offset_hours)
    return {"clip_no": m["n"], "camera_start": cam.isoformat(), "local_start": local.isoformat()}


DEFAULT_FOV = 90  # 1440 real px from a 5760 export (16 px per degree): the MAX_UPSCALE floor
MAX_FOV = 95  # wider than this stretches the edges of a 360 reframe
# X5 flat (single-lens) clips are barrel-distorted; this straightens them and crops away the bent edges
LENS = {"x5": {"k1": 0.12, "k2": 0.015, "crop": 1.14}}


def shot_lens(s: dict, e: dict):
    """The lens correction for one shot: its own `lens`, else the edit's. A card clip (`"card": true`, a rendered map
    or title) has no barrel to straighten, so the edit's lens never reaches it: on a card it is a 1.12x crop."""
    if "lens" in s:
        return s["lens"]
    return None if s.get("card") or s.get("still") else e.get("lens")


def lens_filter(lens, w: int, h: int) -> str:
    """Straighten a barrel-distorted flat clip and crop until no edge is empty; '' when lens is off."""
    if not lens:
        return ""
    p = LENS[lens] if isinstance(lens, str) else lens
    z = float(p["crop"])
    return (f"lenscorrection=cx=0.5:cy=0.5:k1={p['k1']}:k2={p['k2']}:i=bilinear,"
            f"scale=iw*{z}:ih*{z},crop=iw/{z}:ih/{z},")


def fov_problems(e: dict) -> list[str]:
    """360 views wider than MAX_FOV, per shot and thumbnail."""
    out = []
    views = [(f"shot {i + 1}", s.get("view") or {}) for i, s in enumerate(e.get("shots", []))]
    if e.get("thumbnail"):
        views.append(("thumbnail", e["thumbnail"].get("view") or {}))
    for name, v in views:
        if v.get("type") == "tiny-planet":
            continue
        for k in ("fov", "fov_end"):
            if k in v and float(v[k]) > MAX_FOV:
                out.append(f"{name}: {k} {v[k]} is over {MAX_FOV}; edges stretch")
    return out


MAX_UPSCALE = 4 / 3  # owner 2026-12-11: "don't zoom too close if the quality drops"
MOVE_UPSCALE = 1.5  # a move may tighten past it (to ~80 deg on a 5760 export) for at most MOVE_TIGHT_S
MOVE_TIGHT_S = 2.0


def real_px(info: dict, proj: str, view: dict, lens, w: int, h: int, fov: float | None = None) -> int:
    """Source pixels across the output width: what the picture really holds before it is scaled to `w`.

    A 360 view holds `fov` degrees of one lens (an X5 .insv: 2880 px over 200 degrees, so even 95 degrees is a 1.4x
    upscale: reframe in Insta360 Studio and cut its flat export); a flat crop holds what is left after lens crop,
    roll and zoom; a portrait fit over a blur holds its own height across `h`."""
    iw, ih = info["width"], info["height"]
    if proj in ("dfisheye", "insv"):
        f = float(fov if fov is not None else view.get("fov", DEFAULT_FOV))
        return int(f * (iw / 2 if proj == "dfisheye" else iw) / float(view.get("lens_fov", 200)))
    if int(view.get("rotate", 0)) % 180:
        iw, ih = ih, iw
    if view.get("fit", "blur" if iw < ih else "crop") == "blur":
        return int(max(iw, ih * w / h) / float(view.get("zoom", 1.0)))
    return kept_source_px({"width": iw, "height": ih}, {**view, "rotate": 0}, lens, w, h)


def resolution_problems(e: dict, infos: dict) -> list[str]:
    """No shot scales its source up by more than MAX_UPSCALE (1440 real px for a 1920 film). A moving 360 view may
    tighten to MOVE_UPSCALE at one end when the whole move lasts MOVE_TIGHT_S or less. `infos` maps src to
    media_info; cards and sources missing from it are skipped. `min_real_px` in the edit list overrides the floor."""
    w, h = e.get("size", [1920, 1080])
    floor = float(e.get("min_real_px", w / MAX_UPSCALE))
    out = []
    for i, s in enumerate(e.get("shots", [])):
        info = infos.get(s.get("src"))
        if not info or s.get("card") or not info.get("width"):
            continue
        v = s.get("view") or {}
        proj = s.get("projection") or projection_of(info, s["src"])
        fovs = [v.get("fov", DEFAULT_FOV)] + ([v["fov_end"]] if "fov_end" in v else [])
        px = min(real_px(info, proj, v, shot_lens(s, e), w, h, float(f)) for f in fovs)
        dur = (float(s["out"]) - float(s["in"])) / float(s.get("speed", 1))
        allowed = w / MOVE_UPSCALE if len(fovs) > 1 and dur <= MOVE_TIGHT_S else floor
        if px < allowed - 0.5:
            out.append(f"shot {i + 1}: holds {px} real px across {w} (a {w / px:.2f}x upscale; floor {allowed:.0f}); "
                       "aim wider or cut")
    return out


def holder_problems(e: dict) -> list[str]:
    """The camera holder's face (shots tagged "holder": true) stays brief: at most `holder_max_s` in all (default 10 %
    of the planned length, at least 4 s), no single stretch over `holder_stretch_s` (default 4 s), never the thumbnail."""
    shots = e.get("shots", [])
    durs = [(float(s["out"]) - float(s["in"])) / float(s.get("speed", 1)) for s in shots]
    limit = float(e.get("holder_max_s", max(4.0, 0.1 * sum(durs))))
    stretch_max = float(e.get("holder_stretch_s", 4))
    out, total, run = [], 0.0, 0.0
    for i, (s, d) in enumerate(zip(shots, durs)):
        run = run + d if s.get("holder") else 0.0
        total += d if s.get("holder") else 0.0
        if run > stretch_max:
            out.append(f"shot {i + 1}: the camera holder's face runs {run:.1f} s in a row (max {stretch_max:g} s); "
                       "reframe toward what they look at")
            run = 0.0
    if total > limit:
        out.append(f"the camera holder's face is on screen {total:.1f} s (max {limit:.1f} s)")
    if (e.get("thumbnail") or {}).get("holder"):
        out.append("thumbnail: features the camera holder's face; use the place or the moment")
    return out


STYLE_DEFAULT = {"font": None, "text": "#FFFFFF", "accent": "#FFD666", "rule": None, "badge": "#DC1E28",
                 "shade": "#000000", "stroke": "#000000", "card_fade": "#000000",
                 "caption": {"font": None, "size": 54, "color": "#FFFFFF", "box": "#000000", "box_alpha": 0.6,
                             "radius": 16, "pad": [28, 14], "bottom": 112, "fade": 0.2, "max_chars": 42}}
STYLE = dict(STYLE_DEFAULT)


def use_style(e: dict) -> None:
    """Channel look from the edit list's `style` block (font and colours from the written style guide)."""
    STYLE.clear()
    STYLE.update(STYLE_DEFAULT, **(e.get("style") or {}))
    STYLE["caption"] = {**STYLE_DEFAULT["caption"], **((e.get("style") or {}).get("caption") or {})}
    if STYLE["font"] and not Path(STYLE["font"]).is_file():
        die(f"style font {STYLE['font']} not found")


def rgb(hex_or_list, alpha: int | None = None) -> tuple:
    c = tuple(hex_or_list) if isinstance(hex_or_list, (list, tuple)) else \
        tuple(int(hex_or_list.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    return c[:3] + ((alpha,) if alpha is not None else ())


def load_font(size: int):
    from PIL import ImageFont
    env = os.environ.get("TRAVEL_VLOG_FONT")
    for cand in [STYLE["font"], env] + FONT_CANDIDATES:
        if cand and Path(cand).is_file():
            return ImageFont.truetype(cand, size)
    die("no bold TrueType font found; set TRAVEL_VLOG_FONT to a .ttf path")


def need_pillow() -> None:
    try:
        import PIL  # noqa: F401
    except ImportError:
        die("Pillow is required for sheets, titles and thumbnails: python3 -m pip install --user pillow")


def fmt_t(t: float) -> str:
    return f"{int(t // 60):02d}:{t % 60:04.1f}"


# ---------- view filters ----------

INSV_JOIN = "[0:v:1][0:v:0]hstack=inputs=2"  # lens 1 left, lens 0 right: the .lrv layout v360 dfisheye reads


def video_in(proj: str) -> str:
    """filter_complex source pad: an .insv's two fisheye streams joined side by side, else the first video stream."""
    return f"{INSV_JOIN}," if proj == "insv" else "[0:v]"


def view_filter(view: dict, proj: str, w: int, h: int, portrait: bool = False) -> str:
    """ffmpeg filter that turns a source frame into a w x h flat frame.

    A portrait frame is fitted whole over a blurred, darkened copy of itself (`fit: blur`, the default for portrait)
    rather than cropped to 16:9, which would upscale a third of it; `fit: crop` forces the crop.
    """
    v = view or {}
    if proj in ("dfisheye", "insv"):
        fov = float(v.get("fov", DEFAULT_FOV))
        vfov = 2 * math.degrees(math.atan(math.tan(math.radians(fov / 2)) * h / w))
        lens_fov = float(v.get("lens_fov", 200))
        if v.get("type") == "tiny-planet":
            return (f"v360=input=dfisheye:output=stereographic:ih_fov={lens_fov}:iv_fov={lens_fov}"
                    f":pitch=-90:h_fov={fov}:v_fov={fov}:w={h}:h={h}:interp=lanczos,"
                    f"pad={w}:{h}:(ow-iw)/2:0:black")
        return (f"v360=input=dfisheye:output=flat:ih_fov={lens_fov}:iv_fov={lens_fov}"
                f":yaw={float(v.get('yaw', 0))}:pitch={float(v.get('pitch', 0))}:roll={float(v.get('roll', 0))}"
                f":h_fov={fov}:v_fov={vfov:.3f}:w={w}:h={h}:interp=lanczos")
    pre = {90: "transpose=clock,", -90: "transpose=cclock,", 270: "transpose=cclock,",
           180: "hflip,vflip,"}.get(int(v.get("rotate", 0)), "")
    roll = float(v.get("roll", 0))
    cx, cy = float(v.get("x", 0.5)), float(v.get("y", 0.5))
    zoom = float(v.get("zoom", 1.0))
    fit = v.get("fit", "blur" if portrait else "crop")
    if roll:
        r = math.radians(abs(roll))
        cover = f"(cos({r:.5f})+sin({r:.5f})*max(iw/ih,ih/iw))"
        pre += f"rotate={math.radians(roll):.5f}:fillcolor=black,"
        if fit == "blur":
            # keep the largest upright rectangle of the rotated frame: no black wedges at the sides
            pre += f"crop=w='iw/{cover}':h='ih/{cover}',"
        else:
            # rotating needs extra zoom so the corners stay filled
            zoom *= math.cos(r) + math.sin(r) * max(w / h, h / w)
    if fit == "blur":
        return (f"{pre}split[vfg][vbg];[vbg]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
                f"gblur=sigma=40,eq=brightness=-0.08[vbgb];"
                f"[vfg]scale={w}*{zoom:.4f}:{h}*{zoom:.4f}:force_original_aspect_ratio=decrease,"
                f"crop='min(iw,{w})':'min(ih,{h})'[vfgs];[vbgb][vfgs]overlay=(W-w)/2:(H-h)/2")
    return (f"{pre}scale={w}*{zoom:.4f}:{h}*{zoom:.4f}:force_original_aspect_ratio=increase,"
            f"crop={w}:{h}:(iw-{w})*{cx}:(ih-{h})*{cy}")


def pan_filter(view: dict, w: int, h: int, dur: float, fps: float, path: Path) -> str | None:
    """Filter chain for a yaw/pitch/fov move across a 360 shot, or None when the view is static.

    v360 applies a yaw or pitch command as a step relative to the current view, and with both
    axes in one instance the steps compose in the wrong order. So yaw turns the sphere in a
    first equirect stage and pitch and fov aim the flat camera in a second one.
    """
    v = view or {}
    if v.get("track"):
        return track_filter(v, w, h, dur, fps, path)
    keys = [k for k in ("yaw", "pitch", "fov") if f"{k}_end" in v]
    if not keys:
        return None
    start = {"yaw": float(v.get("yaw", 0)), "pitch": float(v.get("pitch", 0)), "fov": float(v.get("fov", DEFAULT_FOV))}
    stage = {"yaw": "v360@sphere yaw", "pitch": "v360@camera pitch", "fov": "v360@camera h_fov"}
    vfov_of = lambda hf: 2 * math.degrees(math.atan(math.tan(math.radians(hf / 2)) * h / w))
    lines, n, prev = [], max(2, int(dur * fps)), dict(start)
    for i in range(1, n + 1):
        f = i / n
        ease = f * f * (3 - 2 * f)
        cmds = []
        for k in keys:
            val = start[k] + (float(v[f"{k}_end"]) - start[k]) * ease
            cmds.append(f"{stage[k]} {val if k == 'fov' else val - prev[k]:.4f}")
            if k == "fov":
                cmds.append(f"v360@camera v_fov {vfov_of(val):.4f}")
            prev[k] = val
        lines.append(f"{f * dur:.4f} " + ",".join(cmds) + ";")
    path.write_text("\n".join(lines) + "\n")
    lens_fov = float(v.get("lens_fov", 200))
    vfov = vfov_of(start["fov"])
    return (f"sendcmd=f='{path}',"
            f"v360@sphere=input=dfisheye:output=equirect:ih_fov={lens_fov}:iv_fov={lens_fov}"
            f":yaw={start['yaw']}:roll={float(v.get('roll', 0))}:w=4096:h=2048,"
            f"v360@camera=input=equirect:output=flat:pitch={start['pitch']}:h_fov={start['fov']}"
            f":v_fov={vfov:.3f}:w={w}:h={h}:interp=lanczos")


def track_at(track: list, t: float) -> tuple[float, float]:
    """Yaw and pitch at t (seconds into the source range) along [[t, yaw, pitch], ...], eased between keys,
    turning the short way round."""
    pts = sorted((float(k[0]), float(k[1]), float(k[2]) if len(k) > 2 else 0.0) for k in track)
    if t <= pts[0][0]:
        return pts[0][1], pts[0][2]
    for (t0, y0, p0), (t1, y1, p1) in zip(pts, pts[1:]):
        if t <= t1:
            f = (t - t0) / max(t1 - t0, 1e-6)
            e = f * f * (3 - 2 * f)
            dy = (y1 - y0 + 180) % 360 - 180
            return y0 + dy * e, p0 + (p1 - p0) * e
    return pts[-1][1], pts[-1][2]


def track_filter(v: dict, w: int, h: int, dur: float, fps: float, path: Path) -> str:
    """A 360 view that follows a subject: `view.track` keys of [t, yaw, pitch], t in seconds from the shot's in."""
    fov = float(v.get("fov", DEFAULT_FOV))
    vfov = 2 * math.degrees(math.atan(math.tan(math.radians(fov / 2)) * h / w))
    y0, p0 = track_at(v["track"], 0)
    lines, n, prev = [], max(2, int(dur * fps)), (y0, p0)
    for i in range(1, n + 1):
        t = i / n * dur
        y, p = track_at(v["track"], t)
        lines.append(f"{t:.4f} v360@sphere yaw {(y - prev[0]):.4f},v360@camera pitch {(p - prev[1]):.4f};")
        prev = (y, p)
    path.write_text("\n".join(lines) + "\n")
    lens_fov = float(v.get("lens_fov", 200))
    return (f"sendcmd=f='{path}',"
            f"v360@sphere=input=dfisheye:output=equirect:ih_fov={lens_fov}:iv_fov={lens_fov}"
            f":yaw={y0}:roll={float(v.get('roll', 0))}:w=4096:h=2048,"
            f"v360@camera=input=equirect:output=flat:pitch={p0}:h_fov={fov}"
            f":v_fov={vfov:.3f}:w={w}:h={h}:interp=lanczos")



def view_samples(v: dict) -> list[tuple[dict, bool]]:
    """Static views a 360 shot passes through: (view, two_stage), two_stage for a move or a track, which
    turn the sphere first and aim the camera second."""
    if v.get("track"):
        ts = sorted(float(k[0]) for k in v["track"])
        ts += [(a + b) / 2 for a, b in zip(ts, ts[1:])]
        return [({**v, "yaw": y, "pitch": p}, True) for y, p in (track_at(v["track"], t) for t in ts)]
    if any(f"{k}_end" in v for k in ("yaw", "pitch", "fov")):
        out = []
        for f in (0, 0.5, 1):
            s = dict(v)
            for k in ("yaw", "pitch", "fov"):
                if f"{k}_end" in v:
                    a = float(v.get(k, DEFAULT_FOV if k == "fov" else 0))
                    s[k] = a + (float(v[f"{k}_end"]) - a) * f
            out.append((s, True))
        return out
    return [(v, False)]


def join_in_view(v: dict, two_stage: bool, w: int = 192, h: int = 108) -> bool:
    """True when the line where the two lenses meet shows in this view: a red and a blue half-frame are
    reframed by the same filter as the render, and both colours turn up."""
    vfov = 2 * math.degrees(math.atan(math.tan(math.radians(float(v.get("fov", DEFAULT_FOV)) / 2)) * h / w))
    lf, fov = float(v.get("lens_fov", 200)), float(v.get("fov", DEFAULT_FOV))
    if two_stage:
        vf = (f"v360=input=dfisheye:output=equirect:ih_fov={lf}:iv_fov={lf}:yaw={float(v.get('yaw', 0))}"
              f":roll={float(v.get('roll', 0))}:w=1024:h=512,v360=input=equirect:output=flat"
              f":pitch={float(v.get('pitch', 0))}:h_fov={fov}:v_fov={vfov:.3f}:w={w}:h={h}")
    else:
        vf = view_filter({**v, "type": None}, "dfisheye", w, h)
    src = "color=red:s=512x512:d=0.04[a];color=blue:s=512x512:d=0.04[b];[a][b]hstack"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-filter_complex", f"{src},{vf},format=rgb24", "-frames:v", "1",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    red = sum(1 for i in range(0, len(raw), 3) if raw[i] > 128 and raw[i + 2] < 100)
    blue = sum(1 for i in range(0, len(raw), 3) if raw[i + 2] > 128 and raw[i] < 100)
    return min(red, blue) > w * h * 0.01


def seam_problems(e: dict) -> list[str]:
    """360 shots on the dual-fisheye path whose view holds the join between the lenses: a person or the horizon
    breaks along it. Aim so the subject sits inside one lens, or set `view.stitch: "flow"`."""
    out = []
    for i, s in enumerate(e.get("shots", [])):
        v = s.get("view") or {}
        moves = any(f"{k}_end" in v for k in ("yaw", "pitch", "fov"))
        if v.get("type") == "tiny-planet" or v.get("stitch") == "flow" or ("yaw" not in v and not v.get("track") and not moves):
            continue
        if any(join_in_view(sv, two) for sv, two in view_samples(v)):
            out.append(f"shot {i + 1}: the lens join shows in the view (yaw {v.get('yaw')}); "
                       "the frame splits along it")
    return out

# ---------- people in the frame ----------

PEOPLE_SWIFT = Path(__file__).with_name("people.swift")
STITCH = Path(__file__).with_name("stitch.py")


def people_cmd() -> list[str]:
    """Apple Vision person and face finder, compiled once into the cache (macOS); TRAVEL_VLOG_PEOPLE overrides it
    with any command that takes image paths and prints the same JSON lines."""
    env = os.environ.get("TRAVEL_VLOG_PEOPLE")
    if env:
        return env.split()
    src = PEOPLE_SWIFT.read_bytes()
    exe = Path.home() / ".cache" / "travel-vlog" / f"people-{hashlib.sha256(src).hexdigest()[:12]}"
    if not exe.exists():
        if not shutil.which("swiftc"):
            die("finding people needs macOS with swiftc (Apple Vision), or TRAVEL_VLOG_PEOPLE set to a detector")
        exe.parent.mkdir(parents=True, exist_ok=True)
        run(["swiftc", "-O", str(PEOPLE_SWIFT), "-o", str(exe)])
    return [str(exe)]


def detect_people(images: list[Path]) -> list[dict]:
    if not images:
        return []
    out = run(people_cmd() + [str(p) for p in images], capture=True).stdout
    found = {}
    for line in out.splitlines():
        d = json.loads(line)
        found[d["image"]] = d
    return [found.get(str(p), {"people": [], "faces": []}) for p in images]


def pose_at(view: dict, t: float, dur: float) -> dict:
    """The static view a 360 shot shows t seconds into its dur-second range: along its track, or eased along
    yaw_end, pitch_end and fov_end the way pan_filter moves it."""
    v = {k: val for k, val in view.items() if not k.endswith("_end")}
    if view.get("track"):
        v["yaw"], v["pitch"] = track_at(view["track"], t)
        return v
    f = min(max(t / max(dur, 1e-6), 0.0), 1.0)
    e = f * f * (3 - 2 * f)
    for k, d in (("yaw", 0.0), ("pitch", 0.0), ("fov", float(DEFAULT_FOV))):
        if f"{k}_end" in view:
            a = float(view.get(k, d))
            v[k] = a + (float(view[f"{k}_end"]) - a) * e
    return v


def shot_people(s: dict, e: dict, tmp: Path, every: float) -> dict:
    """Sample a footage shot every `every` s: who is in the view, and for a 360 shot who is anywhere in the sphere
    (as yaw and pitch), so a view that misses the people can be told from a shot with nobody in it."""
    info = media_info(s["src"])
    proj = s.get("projection") or projection_of(info, s["src"])
    tin, tout = float(s["in"]), float(s["out"])
    view = s.get("view", {})
    times = [tin + k * every for k in range(int((tout - tin) / every) + 1) if tin + k * every < tout]
    w, h = 640, 360
    views, spheres, wides = [], [], []
    fov = float(view.get("fov", DEFAULT_FOV))
    wfov = min(150.0, fov + 45)
    for k, t in enumerate(times):
        if proj in ("dfisheye", "insv"):
            v = pose_at(view, t - tin, tout - tin)
            vf = view_filter(v, proj, w, h)
            sp, wp = tmp / f"s{k:04d}.jpg", tmp / f"w{k:04d}.jpg"
            ffmpeg(["-ss", f"{t}", "-i", s["src"], "-frames:v", "1", "-filter_complex",
                    f"{video_in(proj)}v360=input=dfisheye:output=equirect:ih_fov=200:iv_fov=200:w=2048:h=1024", str(sp)])
            ffmpeg(["-ss", f"{t}", "-i", s["src"], "-frames:v", "1", "-filter_complex",
                    f"{video_in(proj)}{view_filter({**v, 'fov': wfov}, proj, w * 3 // 2, h * 3 // 2)}", str(wp)])
            spheres.append(sp)
            wides.append(wp)
        else:
            lens = shot_lens(s, e)
            vf = square_pixels(info) + lens_filter(lens, w, h) + view_filter(view, proj, w, h, is_portrait(info, view))
        vp = tmp / f"v{k:04d}.jpg"
        ffmpeg(["-ss", f"{t}", "-i", s["src"], "-frames:v", "1", "-filter_complex", f"{video_in(proj)}{vf}", str(vp)])
        views.append(vp)
    seen = detect_people(views)
    around = detect_people(spheres) if spheres else [None] * len(views)
    wide = detect_people(wides) if wides else [{}] * len(views)
    k = math.tan(math.radians(wfov / 2)) / math.tan(math.radians(fov / 2))
    samples = []
    for t, v, wd in zip(times, seen, wide):
        row = {"t": round(t - tin, 2), "in_view": len(v.get("people", [])) + len(v.get("faces", [])),
               "cut": edge_cuts(v, in_view(wd, k)), "words": sum(len(x["text"].split()) for x in v.get("text", []))}
        a = around[len(samples)]
        if a is not None:
            row["sphere"] = [[round((b[0] + b[2] / 2 - 0.5) * 360, 1), round((0.5 - b[1] - b[3] / 2) * 180, 1)]
                             for b in a.get("people", [])]
        samples.append(row)
    return {"projection": proj, "every": every, "samples": samples}


EDGE = 0.01  # a box this close to the frame edge is cut by it


def touches(b: list) -> bool:
    x, y, w, h = b
    return x <= EDGE or y <= EDGE or x + w >= 1 - EDGE or y + h >= 1 - EDGE


def in_view(wide: dict, k: float) -> dict:
    """Boxes found in a wider look around the same view, in the view's own 0-1 frame (they may run past it): a
    subject cut by the view's edge is often not found inside the view at all."""
    def m(b):
        x0, y0, x1, y1 = (0.5 + (c - 0.5) * k for c in (b[0], b[1], b[0] + b[2], b[1] + b[3]))
        return [x0, y0, x1 - x0, y1 - y0]

    def seen(b):
        return b[0] < 1 and b[1] < 1 and b[0] + b[2] > 0 and b[1] + b[3] > 0

    out = {key: [m(b) for b in wide.get(key, []) if seen(m(b))] for key in ("people", "faces", "objects")}
    out["text"] = [{**x, "box": m(x["box"])} for x in wide.get("text", []) if seen(m(x["box"]))]
    return out


def edge_cuts(found: dict, around: dict | None = None) -> dict:
    """What the frame edge cuts in one view: a face at any edge, a person at the top or the sides (a body may run
    out at the bottom), text, and the largest salient object; `around` adds what a wider look saw."""
    around = around or {}
    faces = found.get("faces", []) + around.get("faces", [])
    bodies = found.get("people", []) + around.get("people", [])
    texts = [x["box"] for x in found.get("text", []) + around.get("text", [])]
    objs = sorted(found.get("objects", []), key=lambda b: b[2] * b[3], reverse=True)[:1]
    side = lambda b: b[3] > 0.25 and (b[0] <= EDGE or b[1] <= EDGE or b[0] + b[2] >= 1 - EDGE)
    return {"people": sum(touches(b) for b in faces) + sum(side(b) for b in bodies),
            "sign": sum(touches(b) for b in texts),
            "object": sum(touches(b) for b in objs)}


def read_time(words: int) -> float:
    """Seconds a viewer needs to read a sign: 2 s plus 0.3 s a word, at most 5 s."""
    return min(5.0, 2 + 0.3 * words)


def subject_problems(e: dict, rep: dict | None) -> list[str]:
    """The shot's `subject` (people, by default; or sign, object) whole in the frame for all but one sample, and a
    sign held long enough to read. A `place` shot is not checked for cuts."""
    if rep is None:
        return []
    probs = []
    for i, s in enumerate(e["shots"]):
        r = rep["shots"].get(str(i + 1))
        if s.get("still") or not r or "cut" not in (r["samples"] or [{}])[0]:
            continue
        kind = s.get("subject", "people")
        if kind == "place":  # a street, a crowd, a view: strangers, shop signs and stalls at the edge belong to it
            continue
        cut = [sm["t"] for sm in r["samples"] if sm["cut"].get(kind)]
        if len(cut) > 1 and not s.get("edge_checked"):
            probs.append(f"shot {i + 1}: the frame edge cuts the {kind} at {', '.join(f'{t:g}' for t in cut[:4])} s; "
                         "frame all of it with a margin (`vlog.py fit` for a 360 view)")
        if kind == "sign":
            words = max((sm["words"] for sm in r["samples"]), default=0)
            held = (float(s["out"]) - float(s["in"])) / float(s.get("speed", 1))
            if round(held, 2) < round(read_time(words), 2):
                probs.append(f"shot {i + 1}: a sign of {words} words needs {read_time(words):.1f} s; it is held {held:.1f} s")
    return probs


def empty_runs(samples: list[dict], every: float, need_elsewhere: bool) -> float:
    """Longest stretch (s) with nobody in the view; for 360 only while somebody is elsewhere in the sphere."""
    best = cur = 0.0
    for sm in samples:
        empty = sm["in_view"] == 0 and (not need_elsewhere or bool(sm.get("sphere")))
        cur = cur + every if empty else 0.0
        best = max(best, cur)
    return best


def people_problems(e: dict, rep: dict | None) -> list[str]:
    """A shot may show nobody only when it says what it shows instead (`landmark`)."""
    if rep is None:
        return ["no people check: run `vlog.py people` on the edit list"]
    probs = []
    for i, s in enumerate(e["shots"]):
        r = rep["shots"].get(str(i + 1))
        if s.get("still") or s.get("landmark") or not r:
            continue
        is360 = r["projection"] in ("dfisheye", "insv")
        run_s = empty_runs(r["samples"], r["every"], need_elsewhere=is360)
        if run_s > 3:
            where = "while people are elsewhere in the sphere: aim the view at them (view.track)" if is360 \
                else "with nobody in it: pick a range with the people, or name the `landmark` it shows"
            probs.append(f"shot {i + 1}: {run_s:.1f} s of view {where}")
    return probs


def subject_boxes(found: dict, subject: str) -> list:
    """Boxes of the shot's subject in one view: people are their faces and heads (the top of a body box)."""
    if subject == "people":
        return found.get("faces", []) + [[x, y, w, min(h, w)] for x, y, w, h in found.get("people", [])]
    if subject == "sign":
        return [t["box"] for t in found.get("text", [])]
    return sorted(found.get("objects", []), key=lambda b: b[2] * b[3], reverse=True)[:1]


def fit_step(view: dict, boxes: list, margin: float = 0.08, w: int = 16, h: int = 9) -> dict:
    """The next view: aim at the middle of the boxes and widen (at most MAX_FOV) or narrow so they fill the frame
    inside the margin. Small-angle steps; `fit` repeats it on a fresh look."""
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[0] + b[2] for b in boxes), max(b[1] + b[3] for b in boxes)
    fov = float(view.get("fov", DEFAULT_FOV))
    vfov = 2 * math.degrees(math.atan(math.tan(math.radians(fov / 2)) * h / w))
    need = max((x1 - x0) * fov, 2 * math.degrees(math.atan(math.tan(math.radians((y1 - y0) * vfov / 2)) * w / h)))
    return {**view, "yaw": round(float(view.get("yaw", 0)) + ((x0 + x1) / 2 - 0.5) * fov, 1),
            "pitch": round(float(view.get("pitch", 0)) - ((y0 + y1) / 2 - 0.5) * vfov, 1),
            "fov": round(min(MAX_FOV, max(50.0, need * (1 + 2 * margin) * 1.1)), 1)}


def cmd_fit(args) -> None:
    """Suggest a 360 view that holds the whole subject at one moment: start from --yaw/--pitch/--fov, look, aim at
    the subject and size the view to it, and repeat until it sits inside the margin."""
    info = media_info(args.src)
    proj = projection_of(info, args.src)
    if proj not in ("dfisheye", "insv"):
        die("fit is for 360 footage; on flat footage pick a crop that keeps the subject whole")
    view = {"yaw": args.yaw, "pitch": args.pitch, "fov": args.fov, "roll": args.roll}
    with tempfile.TemporaryDirectory() as td:
        for k in range(6):
            vp = Path(td) / f"v{k}.jpg"
            ffmpeg(["-ss", f"{args.t}", "-i", args.src, "-frames:v", "1", "-filter_complex",
                    f"{video_in(proj)}{view_filter(view, proj, 640, 360)}", str(vp)])
            boxes = subject_boxes(detect_people([vp])[0], args.subject)
            if not boxes:
                die(f"no {args.subject} in the view at {args.t} s: aim nearer with --yaw/--pitch")
            whole = not any(touches(b) for b in boxes)
            inside = all(b[0] >= 0.08 and b[1] >= 0.08 and b[0] + b[2] <= 0.92 and b[1] + b[3] <= 0.92 for b in boxes)
            if inside or (whole and k):
                break
            view = fit_step(view, boxes)
    print(json.dumps({"t": args.t, **view, "whole": whole}))
    if not whole:
        print(f"the {args.subject} does not fit at fov {MAX_FOV}: frame the faces (or the text) first and show the "
              "rest with a pan or a second angle", file=sys.stderr)
        sys.exit(1)


def cmd_people(args) -> None:
    e, outdir = load_edit(args.edit, writing=False)
    shots = {}
    with tempfile.TemporaryDirectory() as td:
        for i, s in enumerate(e["shots"]):
            if s.get("still"):
                continue
            d = Path(td) / f"{i:03d}"
            d.mkdir()
            shots[str(i + 1)] = shot_people(s, e, d, args.every)
    rep = {"edit_sha256": sha256(Path(args.edit)), "every_s": args.every, "shots": shots}
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"{e['stem']}.people.json").write_text(json.dumps(rep, indent=1))
    probs = people_problems(e, rep) + subject_problems(e, rep)
    for p in probs:
        print(f"FAIL {p}")
    print(f"wrote {e['stem']}.people.json: {len(shots)} shots; {len(probs)} problems")
    sys.exit(1 if probs else 0)


def cmd_find_people(args) -> None:
    """Where the people are in whole clips, as source ranges, for picking shots."""
    for src in args.clips:
        dur = media_info(src)["duration"]
        with tempfile.TemporaryDirectory() as td:
            r = shot_people({"src": src, "in": 0, "out": dur}, {}, Path(td), args.every)
        ranges, start = [], None
        for sm in r["samples"] + [{"t": dur, "in_view": 0}]:
            on = sm["in_view"] > 0 or bool(sm.get("sphere"))
            if on and start is None:
                start = sm["t"]
            if not on and start is not None:
                ranges.append((start, sm["t"]))
                start = None
        print(f"{Path(src).name}: people at " + (", ".join(f"{a:.0f}-{b:.0f}" for a, b in ranges if b - a >= args.every) or "none"))


# ---------- text overlays ----------

def title_png(title: dict, w: int, h: int, out: Path) -> None:
    """Lower-left place/time title with a soft shadow, transparent PNG."""
    from PIL import Image, ImageDraw, ImageFilter
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    shade = float(STYLE.get("title_shade") or 0)
    if shade:
        # style.title_shade: the shade colour at this opacity in the lower-left corner, gone at 60 % of the width
        # and 45 % of the height, so a pale background cannot wash out the title
        from PIL import ImageChops
        ramp = Image.linear_gradient("L")  # 0 at the top, 255 at the bottom
        fy = ramp.resize((w, h)).point(lambda v: max(0, int((v - 255 * 0.55) / 0.45)))
        fx = ramp.transpose(Image.Transpose.ROTATE_270).resize((w, h)).point(lambda v: max(0, int((v - 255 * 0.4) / 0.6)))
        mask = ImageChops.darker(fx, fy).point(lambda v: int(v * shade)).filter(ImageFilter.GaussianBlur(60 * h / 1080))
        img.paste(Image.new("RGBA", (w, h), rgb(STYLE["shade"], 255)), (0, 0), mask)
    main = title.get("text", "").strip()
    sub = title.get("sub", "").strip()
    f1, f2 = load_font(int(h * 0.062)), load_font(int(h * 0.034))
    x, y = int(w * 0.055), int(h * 0.80)
    shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    for dx, dy in ((3, 3),):
        sd.text((x + dx, y + dy), main, font=f1, fill=(0, 0, 0, 200))
        if sub:
            sd.text((x + dx, y - int(h * 0.05) + dy), sub, font=f2, fill=(0, 0, 0, 200))
    shadow = shadow.filter(ImageFilter.GaussianBlur(4))
    img.alpha_composite(shadow)
    d = ImageDraw.Draw(img)
    if sub:
        d.text((x, y - int(h * 0.05)), sub.upper(), font=f2, fill=rgb(STYLE["accent"], 255))
    if STYLE["rule"]:
        d.rectangle([x, y - int(h * 0.068), x + int(w * 0.045), y - int(h * 0.062)], fill=rgb(STYLE["rule"], 255))
    d.text((x, y), main, font=f1, fill=rgb(STYLE["text"], 255))
    img.save(out)


CJK_FONTS = ["/System/Library/Fonts/PingFang.ttc", "/System/Library/Fonts/STHeiti Medium.ttc",
             "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"]


def is_cjk(ch: str) -> bool:
    o = ord(ch)
    return 0x2E80 <= o <= 0x9FFF or 0x3000 <= o <= 0x303F or 0xF900 <= o <= 0xFAFF or 0xFF00 <= o <= 0xFFEF


def runs(line: str) -> list[tuple[bool, str]]:
    """Split a line into (cjk, text) runs, so a Latin caption font can carry a Chinese name in a fallback font."""
    out: list[tuple[bool, str]] = []
    for ch in line:
        c = is_cjk(ch) if not ch.isspace() else (out[-1][0] if out else False)
        if out and out[-1][0] == c:
            out[-1] = (c, out[-1][1] + ch)
        else:
            out.append((c, ch))
    return out


def caption_png(text: str, w: int, h: int, out: Path) -> None:
    """One or two lines centred low in the frame on a rounded translucent box (style.caption, sizes in 1080p pixels).
    Chinese characters fall back to `style.caption.font_cjk` (or a system CJK font): the Latin caption fonts have none."""
    from PIL import Image, ImageDraw, ImageFont
    c, k = STYLE["caption"], h / 1080
    size = int(c["size"] * k)
    font = ImageFont.truetype(c["font"], size) if c.get("font") and Path(c["font"]).is_file() else load_font(size)
    cjk_path = next((p for p in [c.get("font_cjk")] + CJK_FONTS if p and Path(p).is_file()), None)
    cjk = ImageFont.truetype(cjk_path, size) if cjk_path else font
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    gap = int(size * 0.25)
    lines = [runs(line) for line in text.split("\n")]
    widths = [sum((cjk if j else font).getlength(t) for j, t in line) for line in lines]
    top = min(f.getbbox("Hg漢")[1] for f in (font, cjk))
    bottom = max(f.getbbox("Hg漢")[3] for f in (font, cjk))
    line_h = bottom - top
    px, py = int(c["pad"][0] * k), int(c["pad"][1] * k)
    bw = int(max(widths)) + 2 * px
    bh = len(lines) * line_h + (len(lines) - 1) * gap + 2 * py
    x0, y1 = (w - bw) // 2, h - int(c["bottom"] * k)
    d.rounded_rectangle([x0, y1 - bh, x0 + bw, y1], int(c["radius"] * k), fill=rgb(c["box"], int(255 * float(c["box_alpha"]))))
    y = y1 - bh + py - top
    for line, lw in zip(lines, widths):
        x = (w - lw) / 2
        for j, t in line:
            f = cjk if j else font
            d.text((x, y), t, font=f, fill=rgb(c["color"], 255))
            x += f.getlength(t)
        y += line_h + gap
    img.save(out)


def caption_of(s: dict) -> dict | None:
    c = s.get("caption")
    if not c:
        return None
    c = dict(c) if isinstance(c, dict) else {"text": c}
    n = len(c["text"])
    c.setdefault("at", 0.5)
    c.setdefault("dur", c.get("hold", min(3.0 if "\n" not in c["text"] else 4.0, max(2.0, 0.6 + 0.07 * n))))
    return c


def looks_like_card(src: str) -> bool:
    p = Path(str(src))
    return "card" in p.stem.lower() or p.stem.endswith(".clip") or "cards" in (x.lower() for x in p.parts[:-1])


def card_problems(e: dict) -> list[str]:
    """Map cards and captions: the limits the style guide sets."""
    probs, stills, pos, last_cap = [], 0, 0.0, None
    max_chars = int(STYLE["caption"]["max_chars"])
    for i, s in enumerate(e["shots"]):
        dur = (float(s["out"]) - float(s["in"])) / float(s.get("speed", 1))
        if s.get("still"):
            stills += 1
            if s.get("map") or "map" in Path(str(s.get("src", ""))).stem:
                import mapcard
                probs += mapcard.card_manifest_problems(i + 1, Path(str(s["src"])))
            if s.get("caption") or s.get("title") or s.get("hook"):
                probs.append(f"shot {i + 1}: a card draws no caption, title or hook; put it on a footage shot")
            if not 2.5 <= dur <= 4:
                probs.append(f"shot {i + 1}: a card holds 2.5 to 4 s, not {dur:.1f}")
        elif e.get("lens") and "lens" not in s and not s.get("card") and looks_like_card(s.get("src", "")):
            probs.append(f"shot {i + 1}: {Path(str(s['src'])).name} looks like a rendered card; mark it "
                         '`"card": true` (or `"lens": null`) so the edit\'s lens does not crop it 1.12x')
        c = caption_of(s)
        if c:
            a, b = float(c["at"]), float(c["at"]) + float(c["dur"])
            if i == 0:
                probs.append("shot 1: no caption on the opening shot (the title is there)")
            lines = c["text"].split("\n")
            if len(lines) > 2 or any(len(line) > max_chars for line in lines):
                probs.append(f"shot {i + 1}: caption over two lines or a line over {max_chars} characters")
            if b > dur:
                probs.append(f"shot {i + 1}: caption ends after the shot")
            if s.get("title") or s.get("hook"):
                probs.append(f"shot {i + 1}: caption and a title on the same shot")
            gap = float(s.get("caption_gap_s", 10))
            if last_cap is not None and pos + a - last_cap < gap:
                probs.append(f"shot {i + 1}: captions less than {gap:g} s apart")
            last_cap = pos + b
        pos += dur
    if stills > 1:
        probs.append(f"{stills} cards; one map card per video")
    return probs


def hook_png(text: str, w: int, h: int, out: Path) -> None:
    """Big centred hook line for the first seconds."""
    from PIL import Image, ImageDraw
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    size = int(h * 0.11)
    font = load_font(size)
    while d.textlength(text, font=font) > w * 0.86 and size > 20:
        size -= 4
        font = load_font(size)
    tw = d.textlength(text, font=font)
    x, y = (w - tw) / 2, h * 0.42
    d.text((x, y), text, font=font, fill=rgb(STYLE["text"], 255), stroke_width=max(3, size // 14),
           stroke_fill=rgb(STYLE["stroke"], 230))
    img.save(out)


# ---------- index ----------

def frame_grabs(src: str, proj: str, every: float, dur: float, tmp: Path, w: int) -> list[tuple[float, Path]]:
    every = min(every, max(dur / 2, 0.05))  # a clip shorter than the step still gets frames
    h = w // 2 if proj in ("dfisheye", "insv") else int(w * 9 / 16)
    vf = (f"v360=input=dfisheye:output=equirect:ih_fov=200:iv_fov=200:w={w}:h={h}" if proj != "flat"
          else f"{square_pixels(media_info(src))}scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2")
    pattern = tmp / "f_%05d.jpg"
    ffmpeg(["-i", src, "-filter_complex", f"{video_in(proj)}fps=1/{every},{vf}", "-q:v", "4", str(pattern)])
    frames = sorted(tmp.glob("f_*.jpg"))
    return [(min(i * every, dur), f) for i, f in enumerate(frames)]


def contact_sheet(grabs: list[tuple[float, Path]], out: Path, cols: int, label: str) -> None:
    from PIL import Image, ImageDraw
    if not grabs:
        return
    first = Image.open(grabs[0][1])
    tw, th = first.size
    rows = math.ceil(len(grabs) / cols)
    head = 34
    sheet = Image.new("RGB", (cols * tw, rows * th + head), (18, 18, 18))
    d = ImageDraw.Draw(sheet)
    d.text((8, 6), label, font=load_font(20), fill=(255, 255, 255))
    small = load_font(max(12, tw // 16))
    for i, (t, f) in enumerate(grabs):
        im = Image.open(f).convert("RGB")
        x, y = (i % cols) * tw, (i // cols) * th + head
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + tw // 3, y + tw // 14 + 4], fill=(0, 0, 0))
        d.text((x + 4, y + 2), fmt_t(t), font=small, fill=(255, 230, 0))
    sheet.save(out, quality=82)


def audio_activity(src: str, dur: float) -> list[float]:
    """Per-second loudness (dBFS) of the speech band, a cheap hint for where people talk."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "error", "-i", src, *audio_map(src), "-vn",
                        "-af", "highpass=f=250,lowpass=f=3500", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                       capture_output=True)
    if p.returncode != 0 or not p.stdout:
        return []
    a = array.array("h")
    a.frombytes(p.stdout[: len(p.stdout) // 2 * 2])
    out = []
    for i in range(0, len(a), 8000):
        seg = a[i:i + 8000]
        rms = math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) or 1e-9
        out.append(round(20 * math.log10(rms / 32768), 1))
    return out


def cmd_index(args) -> None:
    need_pillow()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    index = {"generated": dt.datetime.now().isoformat(timespec="seconds"), "every_s": args.every,
             "clock_offset_hours": args.clock_offset_hours, "clips": []}
    for src in args.clips:
        info = media_info(src)
        proj = projection_of(info, src)
        stem = Path(src).stem
        clock = clip_clock(src, args.clock_offset_hours)
        every = args.every if info["duration"] / args.every <= args.max_frames else info["duration"] / args.max_frames
        with tempfile.TemporaryDirectory() as td:
            grabs = frame_grabs(src, proj, every, info["duration"], Path(td), 320 if proj == "flat" else 400)
            sheets = []
            per = args.cols * args.rows
            for k in range(0, len(grabs), per):
                sp = out / f"{stem}_sheet{k // per + 1:02d}.jpg"
                contact_sheet(grabs[k:k + per], sp, args.cols,
                              f"{Path(src).name}  {clock.get('local_start', '')}  {fmt_t(info['duration'])}  {proj}")
                sheets.append(sp.name)
        act = audio_activity(src, info["duration"]) if info["has_audio"] else []
        loud = [i for i, v in enumerate(act) if v > args.talk_db]
        entry = {"clip": Path(src).name, "path": str(Path(src).resolve()), "projection": proj, **clock,
                 **{k: info.get(k) for k in ("duration", "width", "height", "fps", "codec", "has_audio")},
                 "every_s": round(every, 2), "sheets": sheets, "speech_band_db": act,
                 "loud_seconds": loud}
        index["clips"].append(entry)
        md = out / f"{stem}.md"
        if not md.exists():
            lines = [f"# {Path(src).name}", "", f"- local start: {clock.get('local_start', 'unknown')}",
                     f"- length: {fmt_t(info['duration'])}, {proj}, {info.get('width')}x{info.get('height')}",
                     f"- sheets: {', '.join(sheets)}", f"- loud seconds (speech band > {args.talk_db} dBFS): "
                     f"{compress_ranges(loud) or 'none'}", "", "## Shots", "",
                     "<!-- one line per moment: `mm:ss-mm:ss` what is seen; `*` marks a key moment, "
                     "`!` marks private content to cut (card, receipt, booking ref, passport, address, a third person) -->",
                     ""]
            md.write_text("\n".join(lines))
        print(f"indexed {Path(src).name}: {len(sheets)} sheet(s), {fmt_t(info['duration'])}, {proj}")
    idx = out / "index.json"
    old = json.loads(idx.read_text()) if idx.exists() else {"clips": []}
    keep = {c["clip"]: c for c in old.get("clips", [])}
    keep.update({c["clip"]: c for c in index["clips"]})
    index["clips"] = sorted(keep.values(), key=lambda c: c.get("local_start") or c["clip"])
    idx.write_text(json.dumps(index, indent=2))
    print(f"wrote {idx}")


def compress_ranges(xs: list[int], gap: int = 3) -> str:
    """Seconds list to 'mm:ss-mm:ss' ranges, bridging gaps up to `gap` seconds."""
    if not xs:
        return ""
    out, start, prev = [], xs[0], xs[0]
    for x in xs[1:] + [None]:
        if x is not None and x <= prev + gap:
            prev = x
            continue
        out.append(f"{fmt_t(start)}-{fmt_t(prev + 1)}")
        if x is not None:
            start = prev = x
    return ", ".join(out)


# ---------- naming ----------

def check_name(stem: str, title: str | None = None) -> list[str]:
    errs = []
    if not STEM_RE.match(stem):
        errs.append(f"stem {stem!r} is not <series>-d<dd>-<nn>-<topic-slug> (for example tw26-d01-01-arrival)")
    if title is not None:
        if not TITLE_RE.match(title):
            errs.append(f"title {title!r} is not '<Series> · Day <d> · <Topic>'")
        m = STEM_RE.match(stem)
        dm = re.search(r"· Day (\d{1,2}) ·", title)
        if m and dm and int(m["day"]) != int(dm[1]):
            errs.append(f"title day {dm[1]} does not match stem day {m['day']}")
        if len(title) > 100:
            errs.append("title is over YouTube's 100 characters")
    return errs


def cmd_name(args) -> None:
    errs = check_name(args.stem, args.title)
    for e in errs:
        print(f"FAIL {e}")
    if errs:
        sys.exit(1)
    print("ok")


# ---------- edit list ----------

def load_edit(path: str, writing: bool = True) -> tuple[dict, Path]:
    p = Path(path)
    e = json.loads(p.read_text())
    for k in ("stem", "title", "shots"):
        if k not in e:
            die(f"{p}: missing '{k}'")
    errs = check_name(e["stem"], e["title"])
    if errs:
        die("; ".join(errs))
    if not e["shots"]:
        die(f"{p}: no shots")
    outdir = Path(e.get("output_dir") or p.parent)
    for i, s in enumerate(e["shots"]):
        if s.get("kind") == "still":
            s["still"] = s["src"]
        if s.get("still"):
            # A card (map, title): a PNG held for dur seconds, silent, faded in and out.
            dur = float(s["dur"]) if "dur" in s else float(s.get("out", 4)) - float(s.get("in", 0))
            s.update(src=s["still"], **{"in": 0.0, "out": dur}, audio=0)
        if not Path(s["src"]).is_file():
            die(f"shot {i}: source not found: {s['src']}")
        if float(s["out"]) <= float(s["in"]):
            die(f"shot {i}: out must be after in")
        if writing and not s.get("still") and outdir.resolve() == Path(s["src"]).resolve().parent:
            die("output_dir is the footage folder; originals stay read-only, write elsewhere")
    return e, outdir


def planned_duration(e: dict) -> float:
    return sum((float(s["out"]) - float(s["in"])) / float(s.get("speed", 1)) for s in e["shots"])


def upright(img: Path, tmp: Path) -> Path:
    """A phone photo as it is meant to be seen: ffmpeg reads the stored pixels and ignores the EXIF orientation, so a
    portrait photo comes out on its side or, squeezed into a frame, stretched."""
    try:
        from PIL import Image, ImageOps
    except ImportError:
        return img
    with Image.open(img) as im:
        if im.getexif().get(0x0112, 1) == 1:
            return img
        out = tmp / f"upright-{img.stem}.png"
        ImageOps.exif_transpose(im).save(out)
        return out


def render_still(i: int, s: dict, w: int, h: int, fps: float, tmp: Path, draft: bool) -> Path:
    dur = float(s["out"])
    fin, fout = float(s.get("fade_in", s.get("fade", 0.4))), float(s.get("fade_out", s.get("fade", 0.4)))
    col = STYLE["card_fade"].replace("#", "0x")
    vf = (f"scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:{col},setsar=1,"
          f"fps={fps},format=yuv420p")
    if fin:
        vf += f",fade=t=in:d={fin}:color={col}"
    if fout:
        vf += f",fade=t=out:st={max(0.0, dur - fout)}:d={fout}:color={col}"
    out = tmp / f"shot{i:02d}.mov"
    n = shot_frames(dur, fps)
    ffmpeg(["-loop", "1", "-t", f"{dur + 1}", "-i", str(upright(Path(s["src"]), tmp)), "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
            "-vf", f"{vf},trim=end_frame={n}", "-af", f"atrim=end_sample={shot_samples(n, fps)}", "-map", "0:v", "-map", "1:a", "-c:v", "libx264",
            "-preset", "ultrafast" if draft else "medium", "-crf", "26" if draft else "17", "-c:a", "pcm_s16le", str(out)])
    return out


def stitched(s: dict, view: dict, w: int, h: int, fps: float) -> Path:
    """A 360 shot with `view.stitch: "flow"` as a flat clip whose lens join is flow-aligned (stitch.py), cached by its
    inputs: the view never splits along the join, even with a person on it."""
    if projection_of(media_info(s["src"]), s["src"]) != "insv":
        die(f"{s['src']}: stitch needs the .insv master (two fisheye streams)")
    if any(f"{k}_end" in view for k in ("yaw", "pitch", "fov")):
        die(f"{s['src']}: a stitched shot moves by `track` and `roll_track`, not yaw_end/pitch_end/fov_end")
    args = [s["src"], f"{float(s['in'])}", f"{float(s['out'])}"]
    opts = ["--yaw", f"{float(view.get('yaw', 0))}", "--pitch", f"{float(view.get('pitch', 0))}",
            "--roll", f"{float(view.get('roll', 0))}", "--fov", f"{float(view.get('fov', DEFAULT_FOV))}",
            "--size", f"{w}x{h}", "--fps", f"{fps}", "--lens-fov", f"{float(view.get('lens_fov', 200))}"]
    st = Path(s["src"]).stat()
    key = hashlib.sha256(json.dumps([args, opts, st.st_size, st.st_mtime_ns, view.get("track"), view.get("roll_track"),
                                     STITCH.read_bytes().hex()]).encode()).hexdigest()[:16]
    cache = Path.home() / ".cache" / "travel-vlog" / "stitch"
    out = cache / f"{key}.mp4"
    if out.is_file():
        return out
    cache.mkdir(parents=True, exist_ok=True)
    for k, flag in (("track", "--track"), ("roll_track", "--roll-track")):
        if view.get(k):
            jf = cache / f"{key}.{k}.json"
            jf.write_text(json.dumps(view[k]))
            opts += [flag, str(jf)]
    if not shutil.which("uv"):
        die("stitch needs uv (it runs stitch.py with numpy and opencv)")
    part = cache / f"{key}.part.mp4"
    run(["uv", "run", "--no-project", "--with", "numpy", "--with", "opencv-python-headless", "python3",
         str(STITCH), *args, str(part), *opts])
    part.rename(out)
    return out


def _duck(label: str, dk: dict, out: str) -> str:
    a, b, db, r = float(dk["from"]), float(dk["to"]), float(dk["db"]), float(dk.get("ramp", 0.05))
    return f"[{label}]volume=eval=frame:volume='pow(10,({db}/20)*clip(min((t-{a})/{r},({b}-t)/{r}),0,1))'[{out}];"


def insert_mix(inserts: list, first_input: int, cam: str, mus: str | None) -> tuple[list, str]:
    """Inputs and filters that lay `inserts` over the camera sound and the bed (if any) into [mix]."""
    inputs, fc, labels = [], "", []
    for q, it in enumerate(inserts):
        inputs += ["-ss", f"{float(it['ss'])}", "-t", f"{float(it['dur'])}", "-i", it["src"]]
        dur, fd = float(it["dur"]), float(it.get("fade", 0.05))
        stream = f"{first_input + q}:{media_info(it['src'])['audio_index']}"
        fc += (f"[{stream}]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
               f"volume={float(it.get('gain_db', 0))}dB,"
               f"afade=t=in:d={fd},afade=t=out:st={max(0, dur - fd)}:d={fd},adelay={int(float(it['at']) * 1000)}:all=1[ins{q}];")
        labels.append(f"[ins{q}]")
        if it.get("cam_duck"):
            fc += _duck(cam, it["cam_duck"], f"camk{q}")
            cam = f"camk{q}"
        if it.get("mus_duck") and mus:
            fc += _duck(mus, it["mus_duck"], f"musk{q}")
            mus = f"musk{q}"
    streams = [f"[{cam}]"] + ([f"[{mus}]"] if mus else []) + labels
    if len(streams) == 1:
        return inputs, fc + f"{streams[0]}anull[mix];"
    return inputs, fc + "".join(streams) + f"amix=inputs={len(streams)}:normalize=0:duration=first[mix];"


def video_rate(fps) -> float:
    """The edit list's fps as the rate ffmpeg should write. 29.97, 23.976 and 59.94 mean the NTSC rates n*1000/1001:
    written as the decimal, ffmpeg tags the film 2997/100, a different clock from the 30000/1001 the camera shot."""
    fps = float(fps)
    for n in (24000, 30000, 60000):
        if abs(fps - n / 1001) < 0.005:
            return n / 1001
    return fps


def shot_frames(dur: float, fps: float) -> int:
    """Frames the picture of a `dur`-second shot has at `fps`: the fps filter keeps every frame that starts before `dur`."""
    return max(1, math.ceil(dur * fps - 0.01))


def shot_samples(frames: int, fps: float, rate: int = 48000) -> int:
    """Audio samples that last exactly as long as `frames` of picture. The shots are joined end to end, so a shot whose
    sound is shorter than its picture moves every later sound early; a few ms per shot adds up to visible lip lag."""
    return round(frames / fps * rate)


MUTE_RAMP = 0.3

# Each shot's sound only de-clicks at its ends: a longer fade on both sides of a cut is a V-dip qa hears as a
# step of 10 dB or more on every join. The in-sync fill puts the next shot's own first moment under the cut.
AFADE_IN_S, AFADE_OUT_S = 0.01, 0.02
JOIN_FILL = {"dur": 0.12, "gain_db": -4.0, "fade": 0.01}
JOIN_STEP_DB = 10.0


def shot_starts(e: dict, fps: float) -> list[float]:
    """Film time of each shot's first frame, as the joined parts lay them end to end."""
    out, at = [], 0.0
    for s in e["shots"]:
        out.append(at)
        at += shot_frames((float(s["out"]) - float(s["in"])) / float(s.get("speed", 1)), fps) / fps
    return out


def join_fills(e: dict, fps: float, has_audio=lambda src: media_info(src)["has_audio"]) -> list[dict]:
    """An in-sync insert of each incoming shot's own sound across the cut into it. It plays the same samples the shot
    plays, so it adds no new sound; it only fills the de-click fades. Skipped where the edit list already lays an insert
    over the cut, the outgoing shot is silent (a still, a card or `"audio": 0`: the fill would sound under its
    picture), the incoming shot is a still, a speed change, flow-stitched, silent, muted at its start or fades in
    slower than the fill lasts, or where
    the shot or the edit sets `"join_fill": false`."""
    if e.get("join_fill") is False:
        return []
    starts, fd = shot_starts(e, fps), JOIN_FILL["dur"]
    own = [(float(i["at"]), float(i["at"]) + float(i["dur"])) for i in e.get("inserts") or []]
    out = []
    for k, s in enumerate(e["shots"][1:], 1):
        t = starts[k]
        gain = float(s.get("audio", 1.0))
        tin = float(s["in"])
        prev = e["shots"][k - 1]
        if (s.get("still") or prev.get("still") or prev.get("card") or float(prev.get("audio", 1.0)) <= 0
                or s.get("join_fill") is False or float(s.get("speed", 1)) != 1 or gain <= 0
                or float(s.get("afade_in", AFADE_IN_S)) > fd
                or (s.get("view") or {}).get("stitch") == "flow"
                or any(a < t + fd and b > t - 0.1 for a, b in own)
                or any(float(a) < tin + fd + MUTE_RAMP and float(b) > tin for a, b in s.get("mute", []))
                or not has_audio(s["src"])):
            continue
        out.append({"src": s["src"], "ss": tin, "dur": fd, "at": round(t, 4), "fade": JOIN_FILL["fade"],
                    "gain_db": round(JOIN_FILL["gain_db"] + 20 * math.log10(gain), 2), "join_fill": True})
    return out


def join_steps(audio: Path, joins: list[float], win: float = 0.05, reach: float = 0.3) -> list[tuple[float, float]]:
    """The largest fall in level between two neighbouring `win`-second windows near each join, over every grid offset
    in 5 ms steps: the read qa makes. Returns (join, dB) per join."""
    rate, out = 48000, []
    for t in joins:
        a = max(0.0, t - reach - win)
        p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a}", "-t", f"{2 * (reach + win)}", "-i", str(audio),
                            "-map", "0:a", "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True)
        if p.returncode != 0 or not p.stdout:
            die(f"join check could not read the sound of {audio} at {t:.2f} s: {p.stderr.decode(errors='replace').strip()}")
        x = array.array("f", p.stdout)
        n, worst = int(win * rate), 0.0
        for off in range(0, n, int(0.005 * rate)):
            lv = [10 * math.log10(sum(v * v for v in x[i:i + n]) / n + 1e-12) for i in range(off, len(x) - n + 1, n)]
            worst = max([worst] + [lv[k] - lv[k + 1] for k in range(len(lv) - 1)
                                   if abs(a + off / rate + (k + 1) * win - t) <= 0.1])
        out.append((round(t, 3), round(worst, 1)))
    return out


def join_step_problems(e: dict, video: Path, fps: float, limit_db: float = JOIN_STEP_DB) -> list[str]:
    """Cuts where the sound falls `limit_db` or more within 0.1 s: a V-dip of the fades, or a loud shot cut into a
    quiet one. Fix with a fill or an L-cut tail of the outgoing clip; a step inside a shot is not this check."""
    joins = shot_starts(e, fps)[1:]
    return [f"the sound falls {db:g} dB at the cut at {t:.2f} s (into shot {k + 2}); lay a fill or an "
            f"L-cut tail of the outgoing clip over it"
            for k, (t, db) in enumerate(join_steps(video, joins)) if db >= limit_db]


def mute_filter(spans: list[tuple[float, float]], ramp: float = MUTE_RAMP) -> str:
    """Silence each output-time span, easing the sound down over `ramp` s before it and back up after.
    A hard cut to silence is a 20 dB hole the music bed cannot fill in time. The span itself stays
    exactly silent: the gain is evaluated on 1 ms frames and the hard mute is kept underneath."""
    if not spans:
        return ""
    gain = "*".join(f"min(1,max(0,max(({a:.3f}-t-0.001)/{ramp},(t-{b:.3f})/{ramp})))" for a, b in spans)
    hard = "".join(f"volume=enable='between(t,{a:.3f},{b:.3f})':volume=0," for a, b in spans)
    return f"asetnsamples=n=48:p=0,volume='{gain}':eval=frame,{hard}"


def film_mutes(e: dict, fps: float) -> list[tuple[float, float]]:
    """Every shot's muted span in film seconds."""
    spans, at = [], 0.0
    for s in e["shots"]:
        tin, tout, speed = float(s["in"]), float(s["out"]), float(s.get("speed", 1))
        n = shot_frames((tout - tin) / speed, fps)
        spans += [(at + max(0.0, (float(a) - tin) / speed), at + (float(b) - tin) / speed)
                  for a, b in s.get("mute", []) if float(b) > tin and float(a) < tout]
        at += n / fps
    return spans


def bed_lift(spans: list[tuple[float, float]], release_ms: float) -> str:
    """Silence the ducking key from one release time before each mute to its end, so the bed has
    already risen when the camera sound goes quiet, and the mix never falls into a hole."""
    lead = release_ms / 1000
    return mute_filter([(max(0.0, a - lead), b) for a, b in spans], ramp=0.1) if spans else ""


def render_shot(i: int, s: dict, e: dict, w: int, h: int, fps: float, tmp: Path, draft: bool) -> Path:
    if s.get("still"):
        return render_still(i, s, w, h, fps, tmp, draft)
    src = s["src"]
    info = media_info(src)
    proj = s.get("projection") or projection_of(info, src)
    tin, tout = float(s["in"]), float(s["out"])
    speed = float(s.get("speed", 1))
    dur = (tout - tin) / speed
    view = s.get("view", {})
    lens = shot_lens(s, e) if proj == "flat" else None
    mute = [(float(a), float(b)) for a, b in s.get("mute", [])]
    if view.get("stitch") == "flow" and proj in ("dfisheye", "insv"):
        src, proj, view, lens = str(stitched(s, view, w, h, fps)), "flat", {}, None
        mute = [(a - tin, b - tin) for a, b in mute]
        tin, tout = 0.0, tout - tin
        info = media_info(src)
    vf = []
    cmdfile = tmp / f"shot{i:02d}.cmd"
    pan = proj in ("dfisheye", "insv") and pan_filter(view, w, h, dur * speed, info.get("fps", fps) or fps, cmdfile)
    flat = square_pixels(info) + lens_filter(lens, w, h) if proj == "flat" else ""
    vf.append(flat + (pan or view_filter(view, proj, w, h, is_portrait(info, view))))
    if e.get("grade"):
        vf.append(e["grade"])
    if speed != 1:
        vf.append(f"setpts=PTS/{speed}")
    vf += [f"fps={fps}:start_time=0", "tpad=stop_mode=clone:stop=-1", "format=yuv420p", "setsar=1"]
    chain = ",".join(vf)
    inputs = ["-ss", f"{tin}", "-to", f"{tout}", "-i", src]
    fc = f"{video_in(proj)}{chain}[base]"
    last = "base"
    n_in = 1
    for j, b in enumerate(s.get("blur", [])):
        bx, by, bw, bh = (int(float(b[k]) * (w if k in "xw" else h)) for k in "xywh")
        fc += (f";[{last}]split[m{j}][c{j}];[c{j}]crop={bw}:{bh}:{bx}:{by},gblur=sigma=30[bl{j}];"
               f"[m{j}][bl{j}]overlay={bx}:{by}[b{j}]")
        last = f"b{j}"
    overlays = []
    if s.get("hook"):
        hp = tmp / f"hook{i:02d}.png"
        hook_png(s["hook"], w, h, hp)
        overlays.append((hp, 0.15, min(dur - 0.1, float(s.get("hook_s", 2.6))), 0.35))
    if s.get("title"):
        tp = tmp / f"title{i:02d}.png"
        title_png(s["title"], w, h, tp)
        t0 = float(s["title"].get("at", 0.4))
        overlays.append((tp, t0, min(dur - 0.1, t0 + float(s["title"].get("hold", 3.2))), 0.35))
    c = caption_of(s)
    if c:
        cp = tmp / f"caption{i:02d}.png"
        caption_png(c["text"], w, h, cp)
        c0 = float(c["at"])
        overlays.append((cp, c0, min(dur - 0.1, c0 + float(c["dur"])), float(STYLE["caption"]["fade"])))
    for k, (png, a, b, fd) in enumerate(overlays):
        inputs += ["-loop", "1", "-framerate", f"{fps}", "-t", f"{dur + 1}", "-i", str(png)]
        fc += (f";[{n_in}:v]format=rgba,fade=t=in:st={a}:d={fd}:alpha=1,fade=t=out:st={max(a, b - fd)}:d={fd}:alpha=1[o{k}]"
               f";[{last}][o{k}]overlay=0:0:shortest=1[v{k}]")
        last = f"v{k}"
        n_in += 1
    gain = float(s.get("audio", 1.0)) if 0.5 <= speed <= 2 else 0.0
    afade = float(s.get("afade_out", AFADE_OUT_S))
    afade_in = float(s.get("afade_in", AFADE_IN_S))
    n = shot_frames(dur, fps)
    samples = shot_samples(n, fps)
    length = samples / 48000
    if info["has_audio"] and 0.5 <= speed <= 2:
        atempo = f"atempo={speed}," if speed != 1 else ""
        spans = [(max(0.0, (a - tin) / speed), (b - tin) / speed) for a, b in mute if b > tin and a < tout]
        fc += (f";[0:{info['audio_index']}]asetpts=PTS-STARTPTS,{atempo}aresample=48000,aformat=channel_layouts=stereo,volume={gain},{mute_filter(spans)}"
               f"apad,atrim=end_sample={samples},afade=t=in:d={afade_in},afade=t=out:st={max(0, length - afade)}:d={afade}[a]")
    else:
        inputs += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        fc += f";[{n_in}:a]atrim=end_sample={samples}[a]"
    out = tmp / f"shot{i:02d}.mp4"
    fc += f";[{last}]trim=end_frame={n}[vout]"
    ffmpeg([*inputs, "-filter_complex", fc, "-map", "[vout]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "ultrafast" if draft else "medium", "-crf", "26" if draft else "17",
            "-c:a", "pcm_s16le", str(out).replace(".mp4", ".mov")])
    return Path(str(out).replace(".mp4", ".mov"))


BED_UNDER_CAMERA_DB, BED_UNDER_VOICE_DB = 10.0, 18.0
BED_SLACK_DB = 2.0


def window_db(wav: Path, win_s: float = 0.5) -> list[float]:
    """RMS level of a 16-bit PCM wav per window, in dBFS."""
    import wave
    with wave.open(str(wav)) as f:
        n_ch, rate = f.getnchannels(), f.getframerate()
        data = array.array("h", f.readframes(f.getnframes()))
    step = int(rate * win_s) * n_ch
    out = []
    for i in range(0, len(data) - step + 1, step):
        chunk = data[i:i + step]
        ms = sum(x * x for x in chunk) / len(chunk)
        out.append(10 * math.log10(ms / 32768 ** 2) if ms > 0 else -120.0)
    return out


def bed_levels(cam_wav: Path, bed_wav: Path, speech: list[tuple[float, float]] | None = None,
               win_s: float = 0.5) -> dict:
    """How far the music bed sits under the camera sound: the median gap where the camera is audible, and under
    voices. Voices are the windows the transcript marks as speech when it has any; without one, the loudest fifth of
    the audible windows, which on flat road or crowd noise is only the noise. Gaps and silent cards, where the bed may
    rise, are left out."""
    cam, bed = window_db(cam_wav, win_s), window_db(bed_wav, win_s)
    pairs = [(k, c, c - b) for k, (c, b) in enumerate(zip(cam, bed)) if c > -50]
    if not pairs:
        return {"under_camera_db": None, "under_voices_db": None, "windows": 0, "voices_from": None}
    gaps = sorted(g for _, _, g in pairs)
    said = [g for k, _, g in pairs if any(a < (k + 1) * win_s and b > k * win_s for a, b in speech or [])]
    if said:
        lg, src = sorted(said), "transcript"
    else:
        lg, src = sorted(g for _, _, g in sorted(pairs, key=lambda p: p[1], reverse=True)[:max(1, len(pairs) // 5)]), "loudest fifth"
    return {"under_camera_db": round(gaps[len(gaps) // 2], 1), "under_voices_db": round(lg[len(lg) // 2], 1),
            "windows": len(pairs), "voices_from": src}


def speech_spans(e: dict, outdir: Path) -> list[tuple[float, float]]:
    """Output-time spans of the transcript lines that are heard: not muted, not marked doubtful."""
    rep = sound_report(e, outdir, e.get("private_names", []))
    return [(r["video"], r["video_end"]) for r in rep["lines"] if not r["muted"] and not r["doubtful"]]


def bed_problems(recipe: dict) -> list[str]:
    b = recipe.get("music_bed") or {}
    out = []
    for key, want, what in (("under_camera_db", BED_UNDER_CAMERA_DB, "the camera sound"),
                            ("under_voices_db", BED_UNDER_VOICE_DB, "voices")):
        if b.get(key) is not None and b[key] < want - BED_SLACK_DB:
            out.append(f"the music sits {b[key]:g} dB under {what}; keep it about {want:g} dB under "
                       "(lower the track's gain_db): a quiet bed, never leading")
    return out


def loudnorm_pass(src: Path, target: float, tp: float) -> dict:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(src), "-vn", "-af",
                        f"loudnorm=I={target}:TP={tp}:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S)
    if not m:
        die("loudnorm measurement failed")
    return json.loads(m.group(0))


def linear_loudness(meas: dict, target: float, tp: float) -> str:
    """Never loudnorm's dynamic mode (its fallback on a hot mix): it rides the gain inside fades and
    deepens steps. The sample-peak limiter sits 0.7 dB under the true-peak ceiling."""
    gain = target - float(meas["input_i"])
    gain = gain if math.isfinite(gain) else 0.0
    return (f"volume={gain:.2f}dB,"
            f"alimiter=limit={10 ** ((tp - 0.7) / 20):.4f}:attack=2:release=60:level=false:asc=1:latency=1")


def color_range(path: Path) -> str:
    out = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_range,pix_fmt",
               "-of", "json", str(path)], capture=True).stdout
    st = (json.loads(out).get("streams") or [{}])[0]
    return "pc" if st.get("color_range") == "pc" or str(st.get("pix_fmt", "")).startswith("yuvj") else "tv"


def one_range(parts: list[Path], tmp: Path, draft: bool) -> list[Path]:
    """The parts are joined with `concat -c copy`, which keeps one range tag for the whole stream: a limited-range card
    after a full-range clip is then read as full range and comes out 7% grey (Paper 246 -> 228). Convert every part
    that differs to the first part's range; parts already in it are not touched (a fresh render of a part may still differ by encode noise)."""
    want = color_range(parts[0])
    out = []
    for p in parts:
        have = color_range(p)
        if have == want:
            out.append(p)
            continue
        fixed = p.with_name(f"{p.stem}.{want}{p.suffix}")
        ffmpeg(["-i", str(p), "-map", "0", "-vf", f"scale=in_range={have}:out_range={want},format=yuv420p",
                "-color_range", want, "-c:v", "libx264", "-preset", "ultrafast" if draft else "medium",
                "-crf", "26" if draft else "17", "-c:a", "copy", str(fixed)])
        out.append(fixed)
    return out


def cmd_render(args) -> None:
    need_pillow()
    e, outdir = load_edit(args.edit)
    use_style(e)
    probs = fov_problems(e) + seam_problems(e) + holder_problems(e) + card_problems(e) + overrun_problems(e)
    if probs:
        die("; ".join(probs))
    outdir.mkdir(parents=True, exist_ok=True)
    if space_problems([Path(tempfile.gettempdir()), outdir]):
        die("; ".join(space_problems([Path(tempfile.gettempdir()), outdir])))
    w, h = e.get("size", [1920, 1080])
    fps = video_rate(e.get("fps", 25))
    target = float(e.get("loudness_lufs", -14))
    tp = float(e.get("true_peak_db", -1.5))
    fade = float(e.get("fade_s", 0.8))
    end = e.get("ending") or {}
    pfade = float(end.get("picture_fade", ending.PICTURE_FADE_S))
    sfade = float(end.get("sound_fade", ending.SOUND_FADE_S))
    stem = e["stem"]
    final = outdir / f"{stem}{'.draft' if args.draft else ''}.mp4"
    with tempfile.TemporaryDirectory(prefix="travel-vlog-") as td:
        tmp = Path(td)
        parts = one_range([render_shot(i, s, e, w, h, fps, tmp, args.draft) for i, s in enumerate(e["shots"])], tmp,
                          args.draft)
        lst = tmp / "list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        joined = tmp / "joined.mov"
        ffmpeg(["-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)])
        total = media_info(joined)["duration"]
        inputs = ["-i", str(joined)]
        fc = ""
        music = e.get("music") or []
        inserts = (e.get("inserts") or []) + join_fills(e, fps)
        if music:
            duck = e.get("duck", {"threshold": 0.03, "ratio": 6, "attack": 80, "release": 600})
            mus_labels = []
            fc += "[0:a]asplit=2[cam][sc];" if duck else "[0:a]anull[cam];"
            for k, m in enumerate(music):
                inputs += ["-stream_loop", "-1", "-i", m["file"]]
                start = float(m.get("at", 0))
                length = float(m.get("length", total - start))
                if m.get("end") == "outro":  # the track's own ending lands on the last frame
                    m["from"] = ending.outro_from(ending.levels(m["file"]), length)
                fc += (f"[{k + 1}:a]atrim=start={float(m.get('from', 0))}:duration={length},asetpts=PTS-STARTPTS,"
                       f"aresample=48000,aformat=channel_layouts=stereo,volume={float(m.get('gain_db', -14))}dB,"
                       f"afade=t=in:d={float(m.get('fade_in', 1.5))},"
                       f"afade=t=out:st={max(0, length - float(m.get('fade_out', 2.5)))}:d={float(m.get('fade_out', 2.5))},"
                       f"adelay={int(start * 1000)}:all=1[m{k}];")
                mus_labels.append(f"[m{k}]")
            if len(mus_labels) > 1:
                fc += "".join(mus_labels) + f"amix=inputs={len(mus_labels)}:normalize=0[mus];"
            else:
                fc += f"{mus_labels[0]}anull[mus];"
            if duck:
                fc += (f"[sc]{bed_lift(film_mutes(e, fps), float(duck.get('release', 600)))}highpass=f=250,lowpass=f=3500[scf];"
                       f"[mus][scf]sidechaincompress=threshold={duck.get('threshold', 0.03)}:ratio={duck.get('ratio', 6)}"
                       f":attack={duck.get('attack', 80)}:release={duck.get('release', 600)}:makeup=1[musd];")
            else:
                fc += "[mus]anull[musd];"
            fc += "[cam]asplit=2[cam1][camo];[musd]asplit=2[musd1][muso];"
            ins_inputs, ins_fc = insert_mix(inserts, len(music) + 1, "cam1", "musd1")
        else:
            ins_inputs, ins_fc = insert_mix(inserts, 1, "0:a", None)
        inputs += ins_inputs
        fc += ins_fc
        fc += f"[mix]afade=t=in:d={fade / 2},afade=t=out:st={max(0, total - sfade)}:d={sfade}[am]"
        # The audio is mixed in its own pass: in one graph with the video encode, ffmpeg 9 starved the looped
        # music input behind a slow video chain and wrote seconds of digital silence under a card.
        mix_wav = tmp / "mix.wav"
        stems = ["-map", "[camo]", "-t", f"{total}", "-c:a", "pcm_s16le", str(tmp / "cam.wav"),
                 "-map", "[muso]", "-t", f"{total}", "-c:a", "pcm_s16le", str(tmp / "bed.wav")] if music else []
        ffmpeg([*inputs, "-filter_complex", fc, "-map", "[am]", "-t", f"{total}", "-c:a", "pcm_s16le", str(mix_wav), *stems])
        bed = bed_levels(tmp / "cam.wav", tmp / "bed.wav", speech_spans(e, outdir)) if music else None
        mixed = tmp / "mixed.mov"
        ffmpeg(["-i", str(joined), "-i", str(mix_wav), "-filter_complex",
                f"[0:v]fade=t=in:d={fade},fade=t=out:st={max(0, total - pfade)}:d={pfade}[v]",
                "-map", "[v]", "-map", "1:a", "-t", f"{total}",
                "-c:v", "libx264", "-preset", "ultrafast" if args.draft else "slow", "-crf", "26" if args.draft else "18",
                "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", str(mixed)])
        meas = loudnorm_pass(mixed, target, tp)
        ffmpeg(["-i", str(mixed), "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", f"{linear_loudness(meas, target, tp)},aresample=48000,apad", "-shortest",
                "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(final)])
    recipe = {"tool": "travel-vlog/scripts/vlog.py render", "rendered": dt.datetime.now().isoformat(timespec="seconds"),
              "edit_list": str(Path(args.edit).resolve()), "edit_sha256": sha256(Path(args.edit)),
              "output": str(final), "draft": args.draft, "size": [w, h], "fps": fps, "loudness_target": target,
              "loudnorm_first_pass": meas, "sources": sorted({s["src"] for s in e["shots"]}),
              "music": [{k: m.get(k) for k in ("file", "title", "artist", "licence", "credit", "from", "end")}
                        for m in music],
              "ending": {"picture_fade": pfade, "sound_fade": sfade},
              "join_fills": [i["at"] for i in inserts if i.get("join_fill")],
              "music_bed": bed}
    final.with_suffix(".recipe.json").write_text(json.dumps(recipe, indent=2))
    print(f"rendered {final} ({fmt_t(media_info(final)['duration'])})")


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


# ---------- thumbnail ----------

def thumb_lines(words: list[str]) -> list[str]:
    """Two lines balanced by length, so each word stays big at phone size."""
    tokens = " ".join(words).split()
    if len(tokens) < 2:
        return tokens
    return min(([" ".join(tokens[:k]), " ".join(tokens[k:])] for k in range(1, len(tokens))),
               key=lambda pair: max(len(pair[0]), len(pair[1])))


def cmd_thumb(args) -> None:
    need_pillow()
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
    e, outdir = load_edit(args.edit)
    use_style(e)
    th = e.get("thumbnail") or die("edit list has no 'thumbnail' block")
    words = th.get("words", "").split() if isinstance(th.get("words"), str) else th.get("words", [])
    if not 2 <= len(" ".join(words).split()) <= 4:
        die("thumbnail words: use two to four big words")
    outdir.mkdir(parents=True, exist_ok=True)
    src, t = th["src"], float(th["t"])
    info = media_info(src)
    proj = th.get("projection") or projection_of(info, src)
    with tempfile.TemporaryDirectory() as td:
        fr = Path(td) / "f.png"
        ffmpeg(["-ss", f"{t}", "-i", src, "-frames:v", "1", "-filter_complex",
                f"{video_in(proj)}"
                + (square_pixels(info) + lens_filter(th.get('lens', e.get('lens')), THUMB_W, THUMB_H) if proj == 'flat' else "")
                + view_filter(th.get('view', {}), proj, THUMB_W, THUMB_H, is_portrait(info, th.get('view')))
                + (f",{e['grade']}" if e.get("grade") else ""),
                str(fr)])
        img = Image.open(fr).convert("RGB")
    img = ImageEnhance.Contrast(img).enhance(float(th.get("contrast", 1.12)))
    img = ImageEnhance.Color(img).enhance(float(th.get("saturation", 1.2)))
    side = th.get("side", "left")
    grad = Image.new("L", (THUMB_W, THUMB_H), 0)
    gd = ImageDraw.Draw(grad)
    for x in range(THUMB_W):
        f = x / THUMB_W if side == "right" else 1 - x / THUMB_W
        gd.line([(x, 0), (x, THUMB_H)], fill=int(170 * max(0, f - 0.25) / 0.75))
    img = Image.composite(Image.new("RGB", img.size, rgb(STYLE["shade"])), img, grad.filter(ImageFilter.GaussianBlur(30)))
    d = ImageDraw.Draw(img)
    lines = [ln for ln in (th.get("lines") or thumb_lines(words)) if ln]
    colors = [rgb(c) for c in th.get("colors", [STYLE["text"], STYLE["accent"]])]
    y = int(THUMB_H * float(th.get("y", 0.18)))
    for k, ln in enumerate(lines):
        size = 190
        font = load_font(size)
        while d.textlength(ln.upper(), font=font) > THUMB_W * float(th.get("width", 0.5)) and size > 60:
            size -= 6
            font = load_font(size)
        tw = d.textlength(ln.upper(), font=font)
        x = int(THUMB_W * 0.05) if side == "left" else int(THUMB_W * 0.95 - tw)
        d.text((x, y), ln.upper(), font=font, fill=colors[k % len(colors)], stroke_width=max(6, size // 16),
               stroke_fill=rgb(STYLE["stroke"]))
        y += int(size * 1.08)
    if th.get("badge"):
        f = load_font(44)
        bw = d.textlength(th["badge"], font=f) + 36
        bx = THUMB_W - bw - 30 if side == "left" else 30
        d.rounded_rectangle([bx, 28, bx + bw, 96], radius=14, fill=rgb(STYLE["badge"]))
        d.text((bx + 18, 38), th["badge"], font=f, fill=rgb(STYLE["text"]))
    out = outdir / f"{e['stem']}.jpg"
    q = 92
    while True:
        img.save(out, "JPEG", quality=q, optimize=True, progressive=True)
        if out.stat().st_size < THUMB_MAX_BYTES or q < 60:
            break
        q -= 6
    phone = outdir / f"{e['stem']}.phone.jpg"
    img.resize((320, 180), Image.LANCZOS).save(phone, quality=85)
    (outdir / f"{e['stem']}.thumb.json").write_text(json.dumps(
        {"tool": "travel-vlog/scripts/vlog.py thumb", "src": src, "t": t, "words": words, "lines": lines,
         "output": str(out), "bytes": out.stat().st_size}, indent=2))
    print(f"thumbnail {out} ({out.stat().st_size // 1024} KB); phone-size preview {phone}")


# ---------- verify ----------

def frame_stats(video: Path, times: list[float]) -> list[tuple[float, float, float]]:
    from PIL import Image, ImageStat
    res = []
    with tempfile.TemporaryDirectory() as td:
        for k, t in enumerate(times):
            fp = Path(td) / f"v{k}.png"
            ffmpeg(["-ss", f"{t}", "-i", str(video), "-frames:v", "1", "-vf", "scale=320:-2", str(fp)])
            st = ImageStat.Stat(Image.open(fp).convert("L"))
            res.append((t, st.mean[0], st.stddev[0]))
    return res


def measure_loudness(video: Path) -> tuple[float, float]:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(video), "-vn", "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True)
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr)
    tpk = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", p.stderr)
    return (float(i[-1]) if i else float("nan"), float(tpk[-1]) if tpk else float("nan"))


def silent_gaps(video: Path, min_s: float = 1.0, floor_db: int = -45) -> list[tuple[float, float]]:
    """Stretches of near-silence: with a music bed under the whole video there should be none."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(video), "-vn", "-af",
                        f"silencedetect=n={floor_db}dB:d={min_s}", "-f", "null", "-"], capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", p.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", p.stderr)]
    return list(zip(starts, ends + [media_info(video)["duration"]] * (len(starts) - len(ends))))


def bed_gaps(video: Path, dur: float) -> list[tuple[float, float]]:
    """Silent stretches with at least 1 s inside the video's middle (the first and last 1.5 s may fade)."""
    return [(a, b) for a, b in silent_gaps(video) if min(b, dur - 1.5) - max(a, 1.5) >= 1.0]


MIN_HOLD_S = 3.0
SHAKE_LIMIT_PX = 9.0


def shot_spans(e: dict) -> list[tuple[int, float, float]]:
    spans, t = [], 0.0
    for i, s in enumerate(e["shots"], 1):
        d = float(s["dur"]) if "out" not in s and "dur" in s else (float(s["out"]) - float(s.get("in", 0))) / float(s.get("speed", 1))
        spans.append((i, t, t + d))
        t += d
    return spans


def overrun_problems(e: dict, infos: dict | None = None) -> list[str]:
    """A shot whose out point runs past the end of its source: the render pads it with the last frame (tpad clone),
    a frozen hold nobody asked for. One frame of slack covers rounding."""
    out = []
    for i, s in enumerate(e.get("shots", []), 1):
        src = s.get("src")
        if s.get("still") or not src or not Path(src).is_file():
            continue
        info = (infos or {}).get(src) or media_info(src)
        end, fps = info.get("duration", 0.0), info.get("fps") or 30.0
        if end and float(s.get("out", 0)) > end + 1.0 / fps + 0.01:
            out.append(f"shot {i} ends at {float(s['out']):.2f}s but {Path(src).name} is {end:.2f}s long: the render "
                       f"would freeze its last frame; set out to {end:.2f} or re-bake the source longer")
    return out


def hold_problems(e: dict) -> list[str]:
    """A shot too short to read. The edit list may raise the floor, never lower it. A shot tagged ACTION (one beat
    of a run, a crossing, a throw) is cut to the music and is exempt."""
    floor = max(MIN_HOLD_S, float(e.get("min_hold_s", MIN_HOLD_S)))
    return [f"shot {i} is {b - a:.1f}s, under the {floor:g}s hold: merge it into a longer take, extend it or drop it"
            for (i, a, b), s in zip(shot_spans(e), e["shots"])
            if b - a < floor - 0.05 and str(s.get("tag", "")).upper() != "ACTION"]


SHAKE = Path(__file__).with_name("shake.py")
SHAKE_W = 960


def motion_rows(video: Path) -> list[tuple[float, float, float]]:
    """Frame-to-frame camera motion: x, y in 960-wide pixels and roll in radians (shake.py, a RANSAC fit of the
    background, so people moving through the frame do not count)."""
    if not shutil.which("uv"):
        die("the shake check needs uv (it runs shake.py with numpy and opencv)")
    p = subprocess.run(["uv", "run", "--no-project", "--with", "numpy", "--with", "opencv-python-headless", "python3",
                        str(SHAKE), str(Path(video).resolve())], capture_output=True, cwd=SHAKE.parent)
    if p.returncode != 0:
        die(f"shake.py failed ({p.returncode}): {p.stderr.decode(errors='replace').strip()[-800:]}")
    return [tuple(float(x) for x in line.split()) for line in p.stdout.decode().splitlines() if line.strip()]


def moving_mean(xs: list[float], win: int) -> list[float]:
    h = win // 2
    return [sum(xs[max(0, i - h):i + h + 1]) / len(xs[max(0, i - h):i + h + 1]) for i in range(len(xs))]


def corner_shake(rows: list[tuple[float, float, float]], fps: float) -> float | None:
    """RMS of the fastest frame corner's motion after a 0.5 s high-pass, in 1920-wide pixels: the shake left once the
    intended pan or push is taken out. Roll counts at the corner, where a tilting horizon shows most."""
    if len(rows) < max(5, fps / 2):
        return None
    win = max(3, int(round(fps / 2)) | 1)
    cols = list(zip(*rows))
    tx, ty, ang = ([v - m for v, m in zip(c, moving_mean(list(c), win))] for c in cols)
    k = 1920 / SHAKE_W
    mags = [max(math.hypot(x * k - a * cy, y * k + a * cx) for cx in (-960, 960) for cy in (-540, 540))
            for x, y, a in zip(tx, ty, ang)]
    return math.sqrt(sum(m * m for m in mags) / len(mags))


def meter_window(e: dict, a: float, b: float, dur: float) -> tuple[float, float]:
    """The span of one shot the shake meter reads: its own frames only, 0.2 s in from each cut, and never inside the
    film's fade up from black or its closing picture fade, where the tracker reads the brightness ramp as motion."""
    end = e.get("ending") or {}
    head = float(e.get("fade_s", 0.8))
    tail = float(end.get("picture_fade", ending.PICTURE_FADE_S))
    return max(a + 0.2, head), min(b - 0.2, dur - tail)


def shake_problems(e: dict, video: Path, fps: float, dur: float) -> tuple[list[str], list[dict]]:
    rows = motion_rows(video)
    fps = fps or 25.0
    per, fails = [], []
    for i, a, b in shot_spans(e):
        if e["shots"][i - 1].get("still"):
            per.append({"shot": i, "start": round(a, 2), "rms_px": None})
            continue
        lo, hi = meter_window(e, a, b, dur)
        rms = corner_shake(rows[int(lo * fps):int(hi * fps)], fps) if hi > lo else None
        per.append({"shot": i, "start": round(a, 2), "rms_px": None if rms is None else round(rms, 1)})
        if rms is not None and rms >= SHAKE_LIMIT_PX:
            fails.append(f"shot {i} ({a:.1f}-{b:.1f}s) shakes: {rms:.1f}px corner jitter, the line is {SHAKE_LIMIT_PX:g}: "
                         "stabilize it (gyro or a two-pass stabilizer), keep its steadiest 3-6 s, or drop it")
    return fails, per


EDGE_W, EDGE_H, EDGE_FPS = 96, 54, 4


AV_SYNC_LIMIT_MS = 20.0
AV_ENV_RATE = 1000  # 1 ms loudness envelope: fine enough for lip sync, cheap enough to correlate in pure Python


def _envelope(src: str, start: float, length: float) -> list[float]:
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, start)}", "-t", f"{length}", "-i", src, *audio_map(src), "-vn", "-ac", "1",
                        "-ar", "16000", "-f", "s16le", "-"], capture_output=True)
    x = array.array("h", p.stdout[: len(p.stdout) // 2 * 2])
    k = 16000 // AV_ENV_RATE
    return [sum(abs(v) for v in x[i:i + k]) / k for i in range(0, len(x) - k + 1, k)]


def _best_lag(film: list[float], shot: list[float], pad: int) -> tuple[int, float]:
    def norm(v):
        m = sum(v) / len(v)
        d = [a - m for a in v]
        n = math.sqrt(sum(a * a for a in d)) or 1.0
        return [a / n for a in d]
    b = norm(shot)
    best = (0, -1.0)
    for lag in range(-pad, pad + 1):
        a = norm(film[pad + lag: pad + lag + len(b)])
        c = sum(p * q for p, q in zip(a, b))
        if c > best[1]:
            best = (lag, c)
    return best


def _wave(src: str, start: float, length: float, rate: int = 8000) -> list[float]:
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, start)}", "-t", f"{length}", "-i", src, *audio_map(src), "-vn", "-ac", "1",
                        "-ar", f"{rate}", "-f", "s16le", "-"], capture_output=True)
    return [float(v) for v in array.array("h", p.stdout[: len(p.stdout) // 2 * 2])]


def _wave_lag(film: list[float], shot: list[float], pad_ms: int, rate: int = 8000) -> tuple[int, float]:
    """The lag in whole ms whose waveforms match best. Slower than the envelope, but it cannot lock onto the wrong
    beat of a rhythmic sound, so it confirms every envelope reading that would fail."""
    step, pad = rate // 1000, pad_ms * (rate // 1000)
    nb = math.sqrt(sum(v * v for v in shot)) or 1.0
    best = (0, -1.0)
    for ms in range(-pad_ms, pad_ms + 1):
        a = film[pad + ms * step: pad + ms * step + len(shot)]
        if len(a) < len(shot):
            continue
        na = math.sqrt(sum(v * v for v in a)) or 1.0
        c = sum(p * q for p, q in zip(a, shot)) / (na * nb)
        if c > best[1]:
            best = (ms, c)
    return best


def av_sync_problems(e: dict, video: Path, fps: float, limit_ms: float = AV_SYNC_LIMIT_MS) -> tuple[list[str], list[dict]]:
    """Lip sync per shot: the shot's own source sound, found in the film by correlating loudness envelopes around the
    shot's first frame. A lag means the camera sound drifted from its picture (shot sounds joined end to end at the
    wrong lengths). Shots whose sound is buried under music or muted do not correlate and are skipped."""
    fails, rows, frame = [], [], 0
    win, pad = 1.5, 150
    for i, s in enumerate(e["shots"], 1):
        dur = (float(s["out"]) - float(s["in"])) / float(s.get("speed", 1))
        start = frame / fps
        frame += shot_frames(dur, fps)
        src = s.get("src")
        if s.get("still") or not src or float(s.get("speed", 1)) != 1 or float(s.get("audio", 1.0)) == 0 or dur < win + 0.6:
            continue
        if not media_info(src).get("has_audio"):
            continue
        shot = _envelope(src, float(s["in"]) + 0.3, win)
        film = _envelope(str(video), start + 0.3 - pad / AV_ENV_RATE, win + 2 * pad / AV_ENV_RATE)
        if len(shot) < win * AV_ENV_RATE * 0.9 or len(film) < len(shot) + 2 * pad:
            continue
        lag, corr = _best_lag(film, shot, pad)
        if corr < 0.8:
            continue
        how = "envelope"
        if abs(lag) > limit_ms:
            wl, wc = _wave_lag(_wave(str(video), start + 0.3 - pad / AV_ENV_RATE, win + 2 * pad / AV_ENV_RATE),
                               _wave(src, float(s["in"]) + 0.3, win), pad)
            if wc >= 0.5:
                lag, corr, how = wl, wc, "waveform"
        rows.append({"shot": i, "lag_ms": float(lag), "corr": round(corr, 3), "by": how})
        if abs(lag) > limit_ms:
            fails.append(f"shot {i}: its sound plays {abs(lag)} ms {'early' if lag < 0 else 'late'} against its picture "
                         f"(limit {limit_ms:.0f} ms; {how} corr {corr:.2f})")
    return fails, rows


def edge_problems(e: dict, video: Path) -> list[str]:
    """A black band at a frame edge while the middle is lit: a roll, pan or slide that ran past the picture.
    The shake meter does not see it."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf",
                        f"fps={EDGE_FPS},scale={EDGE_W}:{EDGE_H}:flags=area,format=gray", "-f", "rawvideo", "-"],
                       capture_output=True)
    if p.returncode != 0:
        die(f"edge check could not decode {video.name}: {p.stderr.decode(errors='replace').strip()[-300:]}")
    raw, n = p.stdout, EDGE_W * EDGE_H
    hits: dict[int, list[float]] = {}
    spans = shot_spans(e)
    for k in range(len(raw) // n):
        f = raw[k * n:(k + 1) * n]
        rows = [f[y * EDGE_W:(y + 1) * EDGE_W] for y in range(EDGE_H)]
        cols = [bytes(f[y * EDGE_W + x] for y in range(EDGE_H)) for x in range(EDGE_W)]
        middle = sum(sum(r) for r in rows[EDGE_H // 3:2 * EDGE_H // 3]) / (EDGE_H // 3 * EDGE_W)
        # a fill is one flat value edge to edge; a night sky is dark but its noise and lights vary
        if middle > 40 and any(max(a) <= 12 and max(a) - min(a) <= 1 for a in (rows[0], rows[-1], cols[0], cols[-1])):
            t = k / EDGE_FPS
            shot = next((i for i, a, b in spans if a <= t < b), spans[-1][0])
            hits.setdefault(shot, []).append(t)
    return [f"shot {i}: black at the frame edge at {', '.join(f'{t:.2f}' for t in ts[:4])}s: the view ran past the "
            "picture (roll, pan or slide); keep the window inside the source" for i, ts in sorted(hits.items())]


LEVEL_LIMIT_DEG = 2.0
TILT = Path(__file__).with_name("tilt.py")
INSTA_RE = re.compile(r"^VID_\d{8}_\d{6}_\d{2}_\d{3}\.mp4$", re.I)


def turn_cw(info: dict, view: dict) -> int:
    """Clockwise quarter turns from the stored frame to what the filters see: the file's display matrix, then view.rotate."""
    return (360 - int(info.get("rotation", 0)) + int(view.get("rotate", 0))) % 360


def source_tilts(src: str, turn: int, windows: list[tuple[float, float]]) -> list[dict | None] | None:
    """Picture tilt per source window from the camera's own gravity (tilt.py), or None when the file has no accelerometer."""
    if not shutil.which("uv"):
        die("the level check needs uv (it runs tilt.py with telemetry-parser)")
    p = subprocess.run(["uv", "run", "--no-project", "--with", "telemetry-parser", "--with", "numpy", "python3", str(TILT),
                        str(Path(src).resolve()), str(turn), *(f"{a}:{b}" for a, b in windows)],
                       capture_output=True, cwd=TILT.parent)
    if p.returncode != 0:
        die(f"tilt.py failed on {Path(src).name}: {p.stderr.decode(errors='replace').strip()[-400:]}")
    out = json.loads(p.stdout.decode().strip().splitlines()[-1])
    return None if all(x is None for x in out) else out


def level_zoom(roll: float, w: int, h: int) -> float:
    """Extra zoom a crop-mode roll needs so the corners stay filled (as view_filter)."""
    r = math.radians(abs(roll))
    return math.cos(r) + math.sin(r) * max(w / h, h / w)


def kept_source_px(info: dict, view: dict, lens, w: int, h: int) -> int:
    """Source pixels across the output width once lens crop, roll and zoom are applied (flat, crop mode)."""
    iw, ih = info["width"], info["height"]
    if int(view.get("rotate", 0)) % 180:
        iw, ih = ih, iw
    z = float(view.get("zoom", 1.0)) * level_zoom(float(view.get("roll", 0)), w, h)
    z *= float((LENS[lens] if isinstance(lens, str) else lens)["crop"]) if lens else 1.0
    return int(w / max(w * z / iw, h * z / ih))


def min_kept_px(src_w: int) -> int:
    """A 4K source keeps at least 1920 px across; a smaller one may be zoomed at most 1.08."""
    return 1920 if src_w >= 3840 else int(src_w / 1.08)


TOOL_READ_RE = re.compile(r"\b(sensors?|gyro(scope\w*|[ -]?(data|reading|roll|rate)\w*)|gravity|acceleromet\w*|stabili[sz]\w*|stab360|hough|line[ -]?fit\w*|"
                          r"automatic\w*|(the|our|a) (script|tool)\b)", re.I)


def read_problems(i: int, a: float, b: float, s: dict) -> list[str]:
    """A shot the camera's gravity cannot measure is read by a person on the rendered picture: `level_read`. A number
    from the tool that levelled it is not a reading: that tool is what is being checked."""
    r = s.get("level_read")
    if isinstance(r, dict) and TOOL_READ_RE.search(str(r.get("on", ""))):
        return [f"shot {i} ({a:.1f}-{b:.1f}s) level_read comes from a tool ({r['on']}): a person reads a true vertical on "
                "the render; the stabiliser or line fit that levelled it is what is being checked"]
    if not isinstance(r, dict) or not isinstance(r.get("deg"), (int, float)) or not r.get("on"):
        return [f"shot {i} ({a:.1f}-{b:.1f}s) level not read: no gravity measures it, so read the lean of a true vertical "
                "(a post, a door frame, a standing person) on the render at its start, middle and end and record "
                "level_read {deg, on}; automatic line fits lock onto perspective and facades, so they do not count"]
    if abs(float(r["deg"])) >= LEVEL_LIMIT_DEG:
        return [f"shot {i} ({a:.1f}-{b:.1f}s) leans {float(r['deg']):+.1f} degrees, read on {r['on']}: roll it level or cut it"]
    return []


def level_problems(e: dict) -> list[str]:
    """Flat Insta360 shots: the tilt measured from the camera's gravity (`vlog.py level`), less the shot's roll, within
    2 degrees, and the levelled window still keeps enough source pixels; an unmeasured one fails. Every other moving
    shot (360 views, clips levelled or stabilised elsewhere, other cameras) needs a hand reading, `level_read`."""
    out = []
    for i, a, b in shot_spans(e):
        s = e["shots"][i - 1]
        if s.get("still"):
            continue
        if s.get("projection") in ("dfisheye", "insv") or str(s["src"]).lower().endswith(".insv"):
            out += read_problems(i, a, b, s)
            continue
        if "tilt_deg" not in s:
            if INSTA_RE.match(Path(s["src"]).name):
                out.append(f"shot {i} ({a:.1f}-{b:.1f}s) level not measured: run `vlog.py level` on the edit list")
            else:
                out += read_problems(i, a, b, s)
            continue
        if s["tilt_deg"] is None:
            out += read_problems(i, a, b, s)
            continue
        left = float(s["tilt_deg"]) + float((s.get("view") or {}).get("roll", 0))
        if abs(left) >= LEVEL_LIMIT_DEG:
            out.append(f"shot {i} ({a:.1f}-{b:.1f}s) leans {left:+.1f} degrees (source tilt {float(s['tilt_deg']):+.1f}): "
                       f"set view.roll to {-float(s['tilt_deg']):+.1f} (`vlog.py level --apply`), or cut the shot")
        kept, need = s.get("kept_px"), s.get("kept_min_px")
        if kept and need and kept < need:
            out.append(f"shot {i} ({a:.1f}-{b:.1f}s) keeps {kept} source px across once levelled, under {need}: "
                       "widen it, re-aim, or cut the shot")
    return out


def cmd_level(args) -> None:
    p = Path(args.edit)
    e, _ = load_edit(args.edit, writing=False)
    w, h = e.get("size", [1920, 1080])
    lens_default = e.get("lens")
    for i, a, b in shot_spans(e):
        s = e["shots"][i - 1]
        if s.get("still"):
            continue
        info = media_info(s["src"])
        if (s.get("projection") or projection_of(info, s["src"])) != "flat":
            s["tilt_deg"] = None
            print(f"shot {i}: 360, level it with view.roll and record a hand reading in level_read")
            continue
        view = s.setdefault("view", {})
        if not INSTA_RE.match(Path(s["src"]).name):
            print(f"shot {i}: {Path(s['src']).name} is not an Insta360 clip (tilt.py maps the X5's sensor only), record a hand reading in level_read")
            continue
        got = source_tilts(s["src"], turn_cw(info, view), [(float(s["in"]), float(s["out"]))])
        tilt = got[0]["mean"] if got and got[0] else None
        s["tilt_deg"] = tilt
        if tilt is None:
            print(f"shot {i}: no gravity in {Path(s['src']).name}, record a hand reading in level_read")
            continue
        if args.apply:
            view["roll"] = round(-tilt, 1)
        lens = shot_lens(s, e)
        if not is_portrait(info, view):
            s["kept_px"] = kept_source_px(info, view, lens, w, h)
            s["kept_min_px"] = min_kept_px(max(info["width"], info["height"]) if int(view.get("rotate", 0)) % 180 else info["width"])
        print(f"shot {i}: tilt {tilt:+.1f}, roll {float(view.get('roll', 0)):+.1f}"
              + (f", keeps {s['kept_px']} px (min {s['kept_min_px']})" if "kept_px" in s else ""))
    p.write_text(json.dumps(e, indent=1, ensure_ascii=False) + "\n")
    probs = level_problems(e)
    for f in probs:
        print(f"FAIL {f}")
    sys.exit(1 if probs else 0)


QA_SCORE_RE = re.compile(r"\b(\d{1,2}(?:\.\d)?)\s*/\s*10\b")
QA_PASS = 9.0


def qa_score(path: Path) -> float | None:
    """The first 'N/10' in the reviewer's <stem>.qa.md, or None when there is none."""
    if not path.is_file():
        return None
    m = QA_SCORE_RE.search(path.read_text())
    return float(m[1]) if m else None


def cmd_verify(args) -> None:
    need_pillow()
    from PIL import Image
    e, outdir = load_edit(args.edit, writing=False)
    stem = e["stem"]
    video = outdir / f"{stem}.mp4"
    fails, notes = [], []
    w, h = e.get("size", [1920, 1080])
    lo, hi = e.get("length_s", [0, 360])
    use_style(e)
    fails += (fov_problems(e) + seam_problems(e) + holder_problems(e) + card_problems(e) + hold_problems(e)
              + level_problems(e) + moments_problems(e, outdir))
    srcs = {s["src"] for s in e.get("shots", []) if s.get("src") and Path(s["src"]).is_file()}
    infos = {src: media_info(src) for src in srcs}
    fails += resolution_problems(e, infos) + overrun_problems(e, infos)
    pj = outdir / f"{stem}.people.json"
    prep = json.loads(pj.read_text()) if pj.is_file() else None
    if prep and prep.get("edit_sha256") != sha256(Path(args.edit)):
        prep = None
    fails += people_problems(e, prep) + subject_problems(e, prep)
    if not video.is_file():
        die(f"no render at {video}", 1)
    info = media_info(video)
    if (info.get("width"), info.get("height")) != (w, h):
        fails.append(f"size {info.get('width')}x{info.get('height')}, expected {w}x{h}")
    if not info["has_audio"]:
        fails.append("no audio stream")
    if not lo <= info["duration"] <= hi:
        fails.append(f"length {info['duration']:.1f}s is outside {lo}-{hi}s")
    if abs(info["duration"] - planned_duration(e)) > 1.0:
        fails.append(f"length {info['duration']:.1f}s differs from the edit list's {planned_duration(e):.1f}s")
    track_lv = {m["file"]: ending.levels(m["file"]) for m in (e.get("music") or [])[-1:] if Path(m["file"]).is_file()}
    tail = ending.levels(str(video), max(0.0, info["duration"] - 0.5))
    tail_db = 10 * math.log10(sum(10 ** (x / 10) for x in tail) / len(tail)) if tail else None
    rp = video.with_suffix(".recipe.json")
    rendered = json.loads(rp.read_text()).get("ending") if rp.is_file() else None
    fade_used = (rendered or {}).get("picture_fade", e.get("fade_s", 0.8))  # a render before the ending rule: fade_s
    fails += ending.ending_problems({**e, "ending": {"picture_fade": fade_used}}, info["duration"], tail_db, track_lv)
    shake_fails, shake = shake_problems(e, video, info.get("fps", 0.0), info["duration"])
    fails += shake_fails + edge_problems(e, video)
    sync_fails, _ = av_sync_problems(e, video, info.get("fps", 0.0) or float(e.get("fps", 29.97)))
    fails += sync_fails + join_step_problems(e, video, info.get("fps", 0.0) or video_rate(e.get("fps", 25)))
    li, tpk = measure_loudness(video)
    if e.get("music"):
        for a, b in bed_gaps(video, info["duration"]):
            fails.append(f"silent {a:.2f}-{b:.2f}s under the music bed: the music must play through")
    target = float(e.get("loudness_lufs", -14))
    if not abs(li - target) <= 1.0:
        fails.append(f"loudness {li} LUFS, target {target} +/- 1")
    if tpk > -0.5:
        fails.append(f"true peak {tpk} dBFS is above -0.5")
    times = [min(info["duration"] - 0.5, max(0.5, info["duration"] * f)) for f in (0.03, 0.2, 0.4, 0.6, 0.8, 0.97)]
    hook_t = min(2.0, info["duration"] / 2)
    for t, mean, sd in frame_stats(video, [hook_t] + times):
        if mean < 8 or sd < 4:
            fails.append(f"frame at {t:.1f}s looks blank (mean {mean:.0f}, stddev {sd:.0f})")
    if not any(s.get("hook") or s.get("title") for s in e["shots"][:1]):
        fails.append("first shot has no hook or title: the first seconds must say what this video is")
    thumb = outdir / f"{stem}.jpg"
    if not thumb.is_file():
        fails.append(f"no thumbnail {thumb.name}")
    else:
        im = Image.open(thumb)
        if im.size != (THUMB_W, THUMB_H) or im.format != "JPEG":
            fails.append(f"thumbnail is {im.format} {im.size}, expected JPEG 1280x720")
        if thumb.stat().st_size >= THUMB_MAX_BYTES:
            fails.append("thumbnail is 2 MB or more")
    recipe_p = video.with_suffix(".recipe.json")
    if not recipe_p.is_file():
        fails.append("no recipe .json beside the render")
    elif e.get("music"):
        fails += bed_problems(json.loads(recipe_p.read_text()))
    if not e.get("music") and e.get("music") is not False:
        fails.append("no music bed: add an Audio Library track (or set \"music\": false on purpose)")
    for m in e.get("music") or []:
        if not (m.get("licence") and m.get("credit") is not None):
            fails.append(f"music {Path(m['file']).name}: record its licence and credit line (credit may be empty)")
        if m.get("title") and m["title"] not in e.get("description", ""):
            fails.append(f"description does not name the music ({m['title']}) and its licence")
    desc = e.get("description", "")
    for pat, what in ((r"\b\d{4}\b.*\b\d{4}\b", "number groups (card or booking?)"), (r"https?://\S*slack", "a Slack link"),
                      (r"[?&](utm_|si=|fbclid)", "a tracking id")):
        if re.search(pat, desc):
            notes.append(f"description has {what}: check it is not private")
    snd = sound_report(e, outdir, e.get("private_names", []))
    fails += snd["missing"]
    fails += [f"audible line flagged at shot {r['shot']} {r['source']}: '{r['text']}' ({r['flag']})"
              for r in snd["flagged_unmuted"]]
    if not (outdir / f"{stem}.sound.md").is_file():
        fails.append(f"no {stem}.sound.md: run `vlog.py sound` and read every audible line")
    qa = qa_score(outdir / f"{stem}.qa.md")
    if qa is None:
        notes.append(f"no reviewer score yet ({stem}.qa.md): nothing uploads before it scores {QA_PASS:g}/10 or more")
    elif qa < QA_PASS:
        fails.append(f"the reviewer scored it {qa:g}/10 ({stem}.qa.md): nothing uploads under {QA_PASS:g}; fix its misses")
    sheet = outdir / f"{stem}.sheet.jpg"
    cmd_sheet(argparse.Namespace(video=str(video), out=str(sheet), every=max(2.0, info["duration"] / 24)))
    report = {"video": str(video), "duration": round(info["duration"], 2), "loudness_lufs": li, "true_peak_db": tpk,
              "shake": shake, "qa_score": qa, "fails": fails, "notes": notes, "sheet": str(sheet)}
    (outdir / f"{stem}.verify.json").write_text(json.dumps(report, indent=2))
    for f in fails:
        print(f"FAIL {f}")
    for n in notes:
        print(f"NOTE {n}")
    print(f"{'ok' if not fails else 'not ready'}: {video.name} {info['duration']:.1f}s {li} LUFS; look at {sheet}")
    sys.exit(1 if fails else 0)



# ---------- sound: transcripts and sensitive speech ----------

FLAG_RE = re.compile(
    r"\d(?:[ .,-]?\d){5,}|password|passcode|\bpin\b|m[aậ]t kh[aẩ]u|\bcard\b|\bthẻ\b|\bvisa\b|mastercard|\bbank\b|ng[aâ]n h[aà]ng|"
    r"t[aà]i kho[aả]n|\baccount\b|\bti[eề]n\b|dollar|NT\$|booking|[đd][aặ]t ph[oò]ng|passport|h[oộ] chi[eế]u|address|"
    r"[đd][iị]a ch[iỉ]|hotel|kh[aá]ch s[aạ]n|ph[oò]ng s[oố]|room number|\balo\b|\bg[oọ]i\b|(?<!-)\bcall(ed|ing)?\b(?! market)|\bslack\b|"
    r"密碼|信用卡|護照|地址|飯店|房號", re.I)


# a short number is a secret only next to one of these (a PIN, a card); a year or a time is not
SECRET_WORD_RE = re.compile(r"\bpin\b|passcode|password|m[aậ]t kh[aẩ]u|\bm[aã] s[oố]\b|\bcard\b|\bthẻ\b|密碼", re.I)


HALLUCINATION_RE = re.compile(r"subscribe|đăng ký kênh|ghiền mì gõ|thank you\.?$|the end$|cảm ơn các bạn đã theo dõi|字幕", re.I)


def doubtful(sg: dict) -> bool:
    """Whisper invents text on music, wind and silence: repeated tokens, low confidence, stock outro phrases."""
    text = sg.get("text", "").strip()
    return bool(float(sg.get("compression_ratio", 0)) > 2.4 or float(sg.get("avg_logprob", 0)) < -1.0
                or float(sg.get("no_speech_prob", 0)) > 0.6 or HALLUCINATION_RE.search(text))


def whisper_cmd() -> list[str]:
    env = os.environ.get("TRAVEL_VLOG_WHISPER")
    if env:
        return env.split()
    if shutil.which("mlx_whisper"):
        return ["mlx_whisper"]
    uvx = shutil.which("uvx")
    # A version-manager shim can exist on PATH and still fail outside its project, so run it once.
    if uvx and subprocess.run([uvx, "--version"], capture_output=True).returncode == 0:
        return [uvx, "--from", "mlx-whisper", "mlx_whisper"]
    die("no local Whisper: install mlx-whisper (Apple Silicon) or set TRAVEL_VLOG_WHISPER to a whisper CLI "
        "that takes '<audio> --output-format json --output-dir DIR'")


def cmd_transcribe(args) -> None:
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for src in args.clips:
        dest = out / f"{Path(src).stem}.transcript.json"
        if dest.exists() and not args.force:
            print(f"have {dest.name}")
            continue
        if not media_info(src)["has_audio"]:
            dest.write_text(json.dumps({"clip": Path(src).name, "path": str(Path(src).resolve()), "model": None,
                                        "language": None, "no_audio": True, "segments": []}, indent=1))
            print(f"no audio in {Path(src).name}: empty transcript")
            continue
        with tempfile.TemporaryDirectory() as td:
            wav = Path(td) / f"{Path(src).stem}.wav"
            ffmpeg(["-i", src, *audio_map(src), "-vn", "-ac", "1", "-ar", "16000", str(wav)])
            cmd = whisper_cmd() + [str(wav), "--model", args.model, "--output-format", "json", "--output-dir", td,
                                   "--condition-on-previous-text", "False", "--word-timestamps", "True",
                                   "--hallucination-silence-threshold", "2", "--verbose", "False"]
            if args.language:
                cmd += ["--language", args.language]
            p = subprocess.run(cmd, capture_output=True, text=True)
            js = Path(td) / f"{wav.stem}.json"
            if p.returncode != 0 or not js.exists():
                die(f"whisper failed on {src}: {p.stderr.strip()[-800:]}")
            raw = json.loads(js.read_text())
        segs = [{"start": round(float(sg["start"]), 2), "end": round(float(sg["end"]), 2), "text": sg["text"].strip(),
                 "no_speech": round(float(sg.get("no_speech_prob", 0)), 2),
                 "logprob": round(float(sg.get("avg_logprob", 0)), 2),
                 "doubtful": doubtful(sg)} for sg in raw.get("segments", [])]
        dest.write_text(json.dumps({"clip": Path(src).name, "path": str(Path(src).resolve()), "model": args.model,
                                    "language": raw.get("language"), "segments": segs}, ensure_ascii=False, indent=1))
        print(f"transcribed {Path(src).name}: {len(segs)} segments, {raw.get('language')}")


def clip_key(path: str) -> str:
    m = CLIP_TIME_RE.search(Path(path).name)
    return f"{m['d']}_{m['t']}_{m['n']}" if m else Path(path).stem


def transcript_key(f: Path, d: dict) -> str:
    """A transcript names its clip, or else its file does: <clip>.transcript.json (hand-made ones often lack "clip")."""
    return clip_key(d.get("clip") or f.name.removesuffix(".transcript.json"))


def sound_report(e: dict, outdir: Path, names: list[str]) -> dict:
    tdir = Path(e.get("transcripts") or (outdir / "index" if (outdir / "index").is_dir() else outdir))
    trans = {}
    for f in tdir.glob("*.transcript.json"):
        d = json.loads(f.read_text())
        trans[transcript_key(f, d)] = d
    name_re = re.compile("|".join(re.escape(n) for n in names), re.I) if names else None
    rows, missing, flagged, listen, pos = [], [], [], [], 0.0
    for i, s in enumerate(e["shots"]):
        tin, tout, speed = float(s["in"]), float(s["out"]), float(s.get("speed", 1))
        audible = float(s.get("audio", 1.0)) > 0 and 0.5 <= speed <= 2
        if audible:
            d = trans.get(clip_key(s["src"]))
            if d is None:
                missing.append(f"shot {i + 1}: no transcript for {Path(s['src']).name}")
            else:
                for sg in d["segments"]:
                    if sg["end"] <= tin or sg["start"] >= tout or not sg["text"]:
                        continue
                    muted = any(float(a) <= max(sg["start"], tin) and float(b) >= min(sg["end"], tout)
                                for a, b in s.get("mute", []))
                    hit = (FLAG_RE.search(sg["text"]) or (name_re.search(sg["text"]) if name_re else None)
                           or (re.search(r"\b\d{4,5}\b", sg["text"]) if SECRET_WORD_RE.search(sg["text"]) else None))
                    row = {"shot": i + 1, "src": Path(s["src"]).name, "source": [sg["start"], sg["end"]],
                           "video": round(pos + (max(sg["start"], tin) - tin) / speed, 2),
                           "video_end": round(pos + (min(sg["end"], tout) - tin) / speed, 2), "text": sg["text"],
                           "muted": muted, "flag": hit.group(0) if hit else "", "doubtful": sg.get("doubtful", False)}
                    rows.append(row)
                    if hit and not muted and not row["doubtful"]:
                        flagged.append(row)
                    elif hit and not muted:
                        listen.append(row)
        pos += (tout - tin) / speed
    mutes = [{"shot": i + 1, "src": Path(s["src"]).name, "source": m} for i, s in enumerate(e["shots"])
             for m in s.get("mute", [])]
    return {"stem": e["stem"], "lines": rows, "muted_ranges": mutes, "missing": missing, "flagged_unmuted": flagged,
            "listen": listen}


def cmd_sound(args) -> None:
    e, outdir = load_edit(args.edit, writing=False)
    rep = sound_report(e, outdir, args.names or e.get("private_names", []))
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"{e['stem']}.sound.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1))
    md = [f"# {e['stem']}: what can be heard", "",
          "| video | shot | source | heard | state |", "|---|---|---|---|---|"]
    for r in rep["lines"]:
        state = "muted" if r["muted"] else (f"CHECK ({r['flag']})" if r["flag"] else "audible")
        if r.get("doubtful"):
            state += ", doubtful: listen"
        md.append(f"| {fmt_t(r['video'])} | {r['shot']} | {r['src']} {fmt_t(r['source'][0])}-{fmt_t(r['source'][1])} "
                  f"| {r['text'].replace('|', '/')} | {state} |")
    md += ["", "Muted ranges (source seconds):", ""] + [f"- shot {m['shot']} {m['src']} {m['source']}" for m in rep["muted_ranges"]]
    (outdir / f"{e['stem']}.sound.md").write_text("\n".join(md) + "\n")
    for m in rep["missing"]:
        print(f"FAIL {m}")
    for r in rep["flagged_unmuted"]:
        print(f"FAIL shot {r['shot']} {r['src']} {r['source']}: '{r['text']}' ({r['flag']}): mute it or cut it")
    for r in rep["listen"]:
        print(f"LISTEN shot {r['shot']} {r['src']} {r['source']}: '{r['text'][:80]}' ({r['flag']}) is doubtful "
              "(likely Whisper noise on music, wind or water): listen, then mute it or leave it")
    print(f"wrote {e['stem']}.sound.md: {len(rep['lines'])} audible lines; read every line before upload")
    sys.exit(1 if rep["missing"] or rep["flagged_unmuted"] else 0)


# ---------- card: a real map card ----------

def cmd_card(args) -> None:
    need_pillow()
    import mapcard
    card = json.loads(Path(args.card).read_text())
    out = Path(args.out or card.get("out") or Path(args.card).with_suffix(".png"))
    try:
        m = mapcard.make_card(card, out, check=not args.no_pin_check)
    except RuntimeError as ex:
        die(f"{ex}; try again later or set TRAVEL_VLOG_OVERPASS to other mirrors")
    probs = mapcard.card_manifest_problems(0, out)
    pin = m["pin_check"]
    print(f"{out}: {m['geography']} ways drawn {m['features']}; pin gap {pin.get('distance_m')} m "
          f"({pin.get('found') or pin.get('error') or 'not searched'})")
    for p in probs:
        print(f"FAIL {p.replace('shot 0: ', '')}")
    sys.exit(1 if probs else 0)


# ---------- moments: where the content is ----------

SOUNDS_SWIFT = Path(__file__).with_name("sounds.swift")
MOTION = Path(__file__).with_name("motion.py")


def swift_tool(src: Path, env_name: str, what: str) -> list[str]:
    """A Swift helper compiled once into the cache (macOS); the env var overrides it with any command that prints the
    same JSON lines."""
    env = os.environ.get(env_name)
    if env:
        return env.split()
    code = src.read_bytes()
    exe = Path.home() / ".cache" / "travel-vlog" / f"{src.stem}-{hashlib.sha256(code).hexdigest()[:12]}"
    if not exe.exists():
        if not shutil.which("swiftc"):
            die(f"{what} needs macOS with swiftc, or {env_name} set to a command that prints the same JSON lines")
        exe.parent.mkdir(parents=True, exist_ok=True)
        run(["swiftc", "-O", str(src), "-o", str(exe)])
    return [str(exe)]


def sound_rows(src: str, tmp: Path) -> list[dict]:
    wav = tmp / "sound.wav"
    ffmpeg(["-i", src, *audio_map(src), "-vn", "-ac", "1", "-ar", "16000", str(wav)])
    out = run(swift_tool(SOUNDS_SWIFT, "TRAVEL_VLOG_SOUNDS", "finding sound events") + [str(wav), "1.5", "0.3"],
              capture=True).stdout
    return [json.loads(line) for line in out.splitlines() if line.strip()]


def motion_energy(src: str, fps: float) -> list[tuple[float, float]]:
    if not shutil.which("uv"):
        die("finding action needs uv (it runs motion.py with numpy and opencv)")
    p = subprocess.run(["uv", "run", "--no-project", "--with", "numpy", "--with", "opencv-python-headless", "python3",
                        str(MOTION), str(Path(src).resolve()), str(fps)], capture_output=True, cwd=MOTION.parent)
    if p.returncode != 0:
        die(f"motion.py failed ({p.returncode}): {p.stderr.decode(errors='replace').strip()[-800:]}")
    return [tuple(float(x) for x in line.split()) for line in p.stdout.decode().splitlines() if line.strip()]


def photo_cues(photos: Path, clock: dict, dur: float, offset_hours: float) -> list[dict]:
    """Phone photos taken while the clip ran: a photo is somebody saying 'this matters'. EXIF time is local."""
    from PIL import Image
    if not clock:
        return []
    start = dt.datetime.fromisoformat(clock["local_start"])
    cues = []
    for f in sorted(photos.iterdir()):
        if f.suffix.lower() not in (".jpg", ".jpeg", ".heic", ".png"):
            continue
        try:
            raw = Image.open(f).getexif().get(306) or Image.open(f).getexif().get_ifd(0x8769).get(36867)
            taken = dt.datetime.strptime(str(raw), "%Y:%m:%d %H:%M:%S")
        except Exception:
            continue
        t = (taken - start).total_seconds()
        if 0 <= t <= dur:
            cues.append({"kind": "photo", "t": t, "t0": t, "t1": t, "label": f.name, "score": 0.5})
    return cues


def cmd_moments(args) -> None:
    need_pillow()
    import moments as mo
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    tdir = Path(args.transcripts) if args.transcripts else out
    for src in args.clips:
        info = media_info(src)
        proj = projection_of(info, src)
        dur = info["duration"]
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            cues = mo.sound_cues(sound_rows(src, tmp))
            tj = tdir / f"{Path(src).stem}.transcript.json"
            voice = mo.voice_cues(json.loads(tj.read_text())["segments"], args.names) if tj.is_file() else []
            grabs = frame_grabs(src, proj, 1 / args.face_fps, dur, tmp, 960)
            found = detect_people([f for _, f in grabs])
            faces = mo.face_cues([{"t": t, "mouths": d.get("mouths") or []} for (t, _), d in zip(grabs, found)])
            action = mo.action_cues(motion_energy(src, args.motion_fps)) if proj == "flat" else []
            photos = photo_cues(Path(args.photos), clip_clock(src, args.clock_offset_hours), dur,
                                args.clock_offset_hours) if args.photos else []
            moments = mo.pair_moments(cues + voice + faces + action + photos, star=args.star)
            stars = [m for m in moments if m["star"]]
            strip = out / f"{Path(src).stem}.moments.jpg"
            shots = []
            for m in stars:
                for t in ([m["cause"]["t"]] if m["cause"] else []) + ([m["reaction"]["t"]] if m["reaction"] else []):
                    f = tmp / f"m_{len(shots):03d}.jpg"
                    ffmpeg(["-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", "-vf", "scale=480:-2", str(f)])
                    if f.exists():
                        shots.append((t, f))
            if shots:
                contact_sheet(shots, strip, cols=min(6, len(shots)), label=f"{Path(src).name}: starred moments, "
                              "cause then reaction")
        doc = {"clip": Path(src).name, "clip_key": clip_key(src), "path": str(Path(src).resolve()),
               "duration": round(dur, 2), "signals": {"sound": len(cues), "voice": len(voice), "faces": len(faces),
                                                     "action": len(action), "photos": len(photos)},
               "moments": moments}
        dest = out / f"{Path(src).stem}.moments.json"
        dest.write_text(json.dumps(doc, ensure_ascii=False, indent=1))
        print(f"{Path(src).name}: {len(moments)} moments, {len(stars)} starred -> {dest.name}")
        for m in stars:
            c, r = m["cause"], m["reaction"]
            print(f"  * {m['id']} {fmt_t(m['t0'])}-{fmt_t(m['t1'])} score {m['score']}: "
                  f"{'action ' + fmt_t(c['t']) if c else 'no cause'} -> "
                  f"{(r['kind'] + ' ' + fmt_t(r['t'])) if r else 'no reaction'}")


def moments_problems(e: dict, outdir: Path) -> list[str]:
    """Content first: verify's check that no starred moment drops quietly and no reaction loses its cause."""
    import moments as mo
    mdir = Path(e.get("moments_dir") or e.get("transcripts") or (outdir / "index"))
    found = {}
    if mdir.is_dir():
        for f in mdir.glob("*.moments.json"):
            d = json.loads(f.read_text())
            found[d.get("clip_key") or clip_key(d.get("clip") or f.name.removesuffix(".moments.json"))] = d
    return mo.content_problems(e["shots"], found, e.get("dropped_moments") or [], e.get("moments") or [], clip_key)


def cmd_sheet(args) -> None:
    need_pillow()
    info = media_info(args.video)
    with tempfile.TemporaryDirectory() as td:
        grabs = frame_grabs(args.video, "flat", float(args.every), info["duration"], Path(td), 320)
        contact_sheet(grabs, Path(args.out), 6, f"{Path(args.video).name}  {fmt_t(info['duration'])}")
    print(f"sheet {args.out}")


MIN_FREE_GB = float(os.environ.get("TRAVEL_VLOG_MIN_FREE_GB", "20"))


def space_problems(paths: list[Path]) -> list[str]:
    """A render writes gigabytes of parts to the temp folder: a nearly full system disk stalls every seat on the host.
    Point TMPDIR at the work volume."""
    out = []
    for p in paths:
        free = shutil.disk_usage(p).free / 1e9
        if free < MIN_FREE_GB:
            out.append(f"{p} has {free:.0f} GB free (under {MIN_FREE_GB:g}): free space or set TMPDIR to a work volume")
    return out


def main() -> None:
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            die(f"{tool} not found on PATH")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("index", help="contact sheets, audio activity and a description stub per clip")
    p.add_argument("clips", nargs="+")
    p.add_argument("--out", required=True)
    p.add_argument("--every", type=float, default=10.0, help="seconds between sampled frames")
    p.add_argument("--max-frames", type=int, default=120, help="cap per clip; long clips sample less often")
    p.add_argument("--cols", type=int, default=6)
    p.add_argument("--rows", type=int, default=5)
    p.add_argument("--clock-offset-hours", type=float, default=0.0, help="local time minus camera clock")
    p.add_argument("--talk-db", type=float, default=-32.0, help="speech-band level that counts as loud")
    p.set_defaults(fn=cmd_index)
    p = sub.add_parser("name", help="check a stem (and title) against the naming convention")
    p.add_argument("stem")
    p.add_argument("--title")
    p.set_defaults(fn=cmd_name)
    for name, fn, hlp in (("render", cmd_render, "render an edit list to <stem>.mp4"),
                          ("thumb", cmd_thumb, "make <stem>.jpg, 1280x720 under 2 MB"),
                          ("verify", cmd_verify, "check the render, thumbnail and recipe; exit 1 if not ready")):
        p = sub.add_parser(name, help=hlp)
        p.add_argument("edit")
        if name == "render":
            p.add_argument("--draft", action="store_true", help="fast low-quality render for a look")
        p.set_defaults(fn=fn)
    p = sub.add_parser("transcribe", help="local Whisper transcript per clip, cached as <clip>.transcript.json")
    p.add_argument("clips", nargs="+")
    p.add_argument("--out", required=True)
    p.add_argument("--model", default="mlx-community/whisper-large-v3-turbo")
    p.add_argument("--language", help="force a language code; default detects it")
    p.add_argument("--force", action="store_true")
    p.set_defaults(fn=cmd_transcribe)
    p = sub.add_parser("sound", help="list every audible line of an edit list, flag sensitive ones; exit 1 if any is unmuted")
    p.add_argument("edit")
    p.add_argument("--names", nargs="*", help="names that must not be heard (also 'private_names' in the edit list)")
    p.set_defaults(fn=cmd_sound)
    p = sub.add_parser("people", help="who is in each shot's view (and the 360 sphere); fail empty views over 3 s")
    p.add_argument("edit")
    p.add_argument("--every", type=float, default=1.0)
    p.set_defaults(fn=cmd_people)
    p = sub.add_parser("fit", help="a 360 view (yaw, pitch, fov) that holds the whole subject at one moment")
    p.add_argument("src")
    p.add_argument("t", type=float)
    for k, d in (("yaw", 0.0), ("pitch", 0.0), ("roll", 0.0), ("fov", float(DEFAULT_FOV))):
        p.add_argument(f"--{k}", type=float, default=d, help="the view to start from")
    p.add_argument("--subject", choices=["people", "sign", "object"], default="people")
    p.set_defaults(fn=cmd_fit)
    p = sub.add_parser("find-people", help="source ranges where people are in whole clips, for picking shots")
    p.add_argument("clips", nargs="+")
    p.add_argument("--every", type=float, default=1.0)
    p.set_defaults(fn=cmd_find_people)
    p = sub.add_parser("level", help="measure each flat shot's tilt from the camera's gravity into the edit list")
    p.add_argument("edit")
    p.add_argument("--apply", action="store_true", help="set view.roll to level each measured landscape shot")
    p.set_defaults(fn=cmd_level)
    p = sub.add_parser("card", help="a real map card from OpenStreetMap: water, roads, metro, district, a checked "
                                      "pin, EN and ZH name, district, city, time")
    p.add_argument("card", help="card JSON: name, name_zh, lat, lon, district, city, time, from, radius_km")
    p.add_argument("--out")
    p.add_argument("--no-pin-check", action="store_true", help="skip the Nominatim search (offline tests)")
    p.set_defaults(fn=cmd_card)
    p = sub.add_parser("moments", help="where the content is: sound events, voice cues, smiles and action, each "
                                         "reaction paired with its cause, ranked and starred")
    p.add_argument("clips", nargs="+")
    p.add_argument("--out", required=True)
    p.add_argument("--transcripts", help="folder of <clip>.transcript.json (default: --out)")
    p.add_argument("--names", nargs="*", default=[], help="names whose calling marks a moment")
    p.add_argument("--photos", help="folder of phone photos; one taken during a clip marks a moment")
    p.add_argument("--clock-offset-hours", type=float, default=0.0)
    p.add_argument("--face-fps", type=float, default=2.0)
    p.add_argument("--motion-fps", type=float, default=10.0)
    p.add_argument("--star", type=int, default=5, help="star this many top moments per clip")
    p.set_defaults(fn=cmd_moments)
    p = sub.add_parser("sheet", help="contact sheet of any video")
    p.add_argument("video")
    p.add_argument("--out", required=True)
    p.add_argument("--every", type=float, default=5.0)
    p.set_defaults(fn=cmd_sheet)
    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
