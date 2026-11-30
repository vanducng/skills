"""A complete ending: the last shot resolves and holds 4-6 s, the music ends on its own phrase end or outro, the picture
fades about 2 s and the sound about 3 s. `vlog.py render` aligns the bed backwards from the end; `verify` checks it."""
import array
import math
import subprocess

LAST_SHOT_S = (4.0, 6.0)
PICTURE_FADE_S, SOUND_FADE_S = 2.0, 3.0
MIN_PICTURE_FADE_S = 1.5
TAIL_DB = -30.0
PHRASE_SLACK_S = 0.5
STEP = 0.25


def levels(path: str, start: float = 0.0, dur: float | None = None) -> list[float]:
    """RMS dBFS per 0.25 s, mono 8 kHz."""
    cmd = ["ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "error", "-ss", f"{start}"]
    cmd += (["-t", f"{dur}"] if dur else []) + ["-i", path, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    a = array.array("h")
    a.frombytes(raw[: len(raw) // 2 * 2])
    n = int(8000 * STEP)
    out = []
    for i in range(0, len(a), n):
        s = a[i:i + n]
        r = math.sqrt(sum(x * x for x in s) / max(1, len(s))) or 1e-9
        out.append(20 * math.log10(r / 32768))
    return out


def track_end(lv: list[float], floor_db: float = -45.0) -> float:
    """Where the track's own ending has decayed: the last step louder than floor_db, plus one step."""
    for i in range(len(lv) - 1, -1, -1):
        if lv[i] > floor_db:
            return round((i + 1) * STEP, 2)
    return 0.0


def phrase_ends(lv: list[float], dip_db: float = 10.0) -> list[float]:
    """Phrase boundaries: a step at least dip_db under the median of the 2 s before it (a breath, a held stop),
    and the track's end."""
    ends = []
    w = int(2 / STEP)
    for i in range(w, len(lv)):
        prev = sorted(lv[i - w:i])[w // 2]
        if lv[i] < prev - dip_db and (not ends or i * STEP - ends[-1] > 1.0):
            ends.append(round(i * STEP, 2))
    end = track_end(lv)
    ends = [t for t in ends if t < end - 2.0] + ([end] if end else [])  # dips inside the decay are the same ending
    return ends


def outro_from(track_lv: list[float], length: float) -> float:
    """The in-point that lands the track's ending on the film's last frame (the bed aligned backwards)."""
    return round(max(0.0, track_end(track_lv) - length), 2)


def last_footage(shots: list[dict]) -> tuple[int, dict] | None:
    """The closing shot: the last one that is not an end card."""
    for i in range(len(shots) - 1, -1, -1):
        if not shots[i].get("end_card"):
            return i, shots[i]
    return None


def ending_problems(e: dict, duration: float, tail_db: float | None, track_lv: dict) -> list[str]:
    """track_lv maps a music file to its levels; tail_db is the RMS of the film's last 0.5 s."""
    probs = []
    shots = e.get("shots", [])
    last = last_footage(shots)
    if last:
        i, s = last
        dur = (float(s["out"]) - float(s["in"])) / float(s.get("speed", 1))
        if dur < LAST_SHOT_S[0]:
            probs.append(f"ending: the last shot (shot {i + 1}) holds {dur:.1f}s; close on a resolving shot held "
                         f"{LAST_SHOT_S[0]:g}-{LAST_SHOT_S[1]:g}s")
    end = e.get("ending") or {}
    pf = float(end.get("picture_fade", e.get("fade_s", 0.8)))
    if pf < MIN_PICTURE_FADE_S:
        probs.append(f"ending: the picture fades {pf:g}s; fade it about {PICTURE_FADE_S:g}s (ending.picture_fade)")
    if tail_db is not None and tail_db > TAIL_DB:
        probs.append(f"ending: the sound is still at {tail_db:.0f} dB in the last 0.5 s; fade it about "
                     f"{SOUND_FADE_S:g}s so it ends with the picture")
    music = e.get("music") or []
    if music:
        m = music[-1]
        lv = track_lv.get(m["file"])
        if lv:
            length = float(m.get("length", duration - float(m.get("at", 0))))
            start = outro_from(lv, length) if m.get("end") == "outro" else float(m.get("from", 0))
            stop = start + length
            ends = phrase_ends(lv)
            gap = min((abs(stop - t) for t in ends), default=None)
            if gap is None or gap > PHRASE_SLACK_S:
                probs.append(f"ending: the music stops at {stop:.1f}s of its track, {gap if gap is None else round(gap, 1)}"
                             f"s from a phrase end; set \"end\": \"outro\" to align it backwards from the film's end")
    return probs
