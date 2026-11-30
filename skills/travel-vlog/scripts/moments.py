"""Moments: where the content of a clip is (voice, sound, faces, action), each reaction paired with its cause, ranked
and starred; and the content check `verify` runs on an edit list. Pure functions over signal rows, so the tests and
the evals can feed them without footage. `vlog.py moments` gathers the rows."""
import re
import statistics

# SoundAnalysis labels (Apple's built-in classifier, version 1) by what they say about a moment.
SOUND_GROUPS = {
    "laugh": {"laughter", "giggle", "snicker", "belly_laugh", "chuckle_chortle", "baby_laughter"},
    "cheer": {"cheering", "applause", "screaming", "shout", "yell", "children_shouting", "crowd", "whoop"},
    "gasp": {"gasp", "sigh"},
    "music": {"music", "singing"},
    "place": {"bell", "church_bell", "water", "ocean", "waves", "stream", "rain", "wind", "train", "train_horn",
              "railroad_car", "bird", "dog"},
}
REACTIONS = {"laugh", "cheer", "gasp", "smile", "exclaim"}
EXCLAIM_RE = re.compile(r"!|\b(yay|wow|woah|whoa|oh my|omg|yes+|go go|haha+|hihi|ôi|trời ơi|giỏi quá|yeah|nice|"
                        r"oh no|look|nhìn kìa|wa+)\b", re.I)
LAUGH_TOKEN_RE = re.compile(r"\[(laugh|laughter|laughs)\]|\(laugh|ha ?ha|hehe|hihi", re.I)
CAUSE_WINDOW_S = 6.0


def sound_cues(rows: list[dict], min_conf: float = 0.3) -> list[dict]:
    """SoundAnalysis rows (t, dur, label, conf) -> cues, windows of one group within 1 s merged, best confidence kept."""
    cues = []
    for r in sorted(rows, key=lambda r: float(r["t"])):
        group = next((g for g, labels in SOUND_GROUPS.items() if r["label"] in labels), None)
        if not group or float(r["conf"]) < min_conf:
            continue
        t = float(r["t"]) + float(r.get("dur", 1.5)) / 2
        last = next((c for c in reversed(cues) if c["kind"] == group), None)
        if last and t - last["t1"] <= 1.0:
            last["t1"] = t
            if float(r["conf"]) > last["score"]:
                last.update(score=float(r["conf"]), label=r["label"], t=t)
            continue
        cues.append({"kind": group, "t": t, "t0": t, "t1": t, "label": r["label"], "score": float(r["conf"])})
    for c in cues:
        c["kind"] = c["kind"] if c["kind"] in ("laugh", "cheer", "gasp") else f"sound:{c['kind']}"
    return cues


def voice_cues(segments: list[dict], names: list[str] = ()) -> list[dict]:
    """Transcript segments -> exclamations, laughter tokens, names called and questions. Doubtful lines are skipped."""
    name_re = re.compile("|".join(re.escape(n) for n in names), re.I) if names else None
    cues, prev_speaker = [], None
    for sg in segments:
        if sg.get("doubtful"):
            continue
        text, t = sg.get("text", ""), float(sg["start"])
        tags = []
        if LAUGH_TOKEN_RE.search(text):
            tags.append("laugh")
        if EXCLAIM_RE.search(text):
            tags.append("exclaim")
        if name_re and name_re.search(text):
            tags.append("name")
        if text.strip().endswith("?"):
            tags.append("question")
        if sg.get("speaker") is not None and sg.get("speaker") != prev_speaker and prev_speaker is not None:
            tags.append("speaker")
        prev_speaker = sg.get("speaker", prev_speaker)
        if tags:
            kind = "laugh" if "laugh" in tags else "exclaim" if "exclaim" in tags else "voice"
            cues.append({"kind": kind, "t": t, "t0": t, "t1": float(sg.get("end", t)), "label": "+".join(tags),
                         "text": text.strip(), "score": 0.5 + 0.25 * len(tags)})
    return cues


def smile_score(m: dict) -> float:
    """A face's mouth: a smile widens it, a laugh or a shout also opens it (people.swift's wide and open)."""
    return max(0.0, (float(m["wide"]) - 0.20) / 0.10) + max(0.0, (float(m["open"]) - 0.06) / 0.08)


def face_cues(frames: list[dict]) -> list[dict]:
    """Sampled frames (t, mouths) -> smile cues where the best mouth jumps to a clear smile or laugh."""
    cues, prev = [], 0.0
    for f in sorted(frames, key=lambda f: float(f["t"])):
        best = max((smile_score(m) for m in f.get("mouths") or []), default=0.0)
        if best >= 1.0 and best >= prev + 0.5:
            cues.append({"kind": "smile", "t": float(f["t"]), "t0": float(f["t"]), "t1": float(f["t"]),
                         "label": f"{len(f.get('mouths') or [])} face(s)", "score": min(1.5, best / 2)})
        prev = best
    return cues


def action_cues(rows: list[tuple[float, float]], k: float = 2.5) -> list[dict]:
    """Subject motion energy (motion.py) -> spikes over k x the clip's median, merged within 0.5 s."""
    if not rows:
        return []
    med = statistics.median(e for _, e in rows) or 1.0
    cues = []
    for t, e in rows:
        if e < k * med:
            continue
        if cues and t - cues[-1]["t1"] <= 0.5:
            c = cues[-1]
            c["t1"] = t
            if e / med > c["ratio"]:
                c.update(t=t, ratio=e / med)
            continue
        cues.append({"kind": "action", "t": t, "t0": t, "t1": t, "ratio": e / med})
    for c in cues:
        c["score"] = round(min(2.0, c.pop("ratio") / k), 2)
        c["label"] = "motion spike"
    return cues


def pair_moments(cues: list[dict], star: int = 5, min_star_score: float = 1.5) -> list[dict]:
    """Cluster the reactions, pair each cluster with the strongest action in the 6 s before it (cause and reaction are
    one moment, kept whole), add strong actions with no reaction, score by the summed signals, star the best."""
    reactions = sorted((c for c in cues if c["kind"] in REACTIONS), key=lambda c: c["t"])
    actions = sorted((c for c in cues if c["kind"] == "action"), key=lambda c: c["t"])
    context = [c for c in cues if c["kind"] not in REACTIONS and c["kind"] != "action"]
    clusters = []
    for r in reactions:
        if clusters and r["t"] - clusters[-1][-1]["t"] <= 1.5 and r["t"] - clusters[-1][0]["t"] <= 3.0:
            clusters[-1].append(r)
        else:
            clusters.append([r])
    moments, used = [], set()
    for cl in clusters:
        rt = cl[0]["t"]
        before = [a for a in actions if rt - CAUSE_WINDOW_S <= a["t"] <= rt + 0.5]
        cause = max(before, key=lambda a: (a["score"], a["t"])) if before else None
        if cause:
            used.add(id(cause))
        top = max(cl, key=lambda c: c["score"])
        t0 = (cause["t"] - 1.0) if cause else rt - 2.0
        t1 = max(c.get("t1", c["t"]) for c in cl) + 2.0
        near = [c for c in context if t0 <= c["t"] <= t1]
        kinds = sorted({c["kind"] for c in cl})
        score = sum(c["score"] for c in cl) + (cause["score"] if cause else 0) + 0.25 * len(near) + 0.5 * (len(kinds) - 1)
        moments.append({"t0": round(max(0.0, t0), 2), "t1": round(t1, 2),
                        "cause": {"t": round(cause["t"], 2), "kind": "action", "score": cause["score"]} if cause else None,
                        "reaction": {"t": round(top["t"], 2), "kind": top["kind"], "label": top.get("label", ""),
                                     "text": top.get("text", ""), "score": round(top["score"], 2)},
                        "signals": [{k: c[k] for k in ("kind", "t", "label") if k in c} for c in cl + near],
                        "score": round(score, 2)})
    for a in actions:
        if id(a) not in used and a["score"] >= 1.5:
            moments.append({"t0": round(max(0.0, a["t"] - 1.0), 2), "t1": round(a["t"] + 2.0, 2),
                            "cause": {"t": round(a["t"], 2), "kind": "action", "score": a["score"]}, "reaction": None,
                            "signals": [{"kind": "action", "t": a["t"], "label": a["label"]}], "score": a["score"]})
    moments.sort(key=lambda m: m["t0"])
    paired = [m for m in moments if m["reaction"]]
    merged = []
    for m in moments:
        if not m["reaction"] and any(p["t0"] <= m["cause"]["t"] <= p["t1"] for p in paired):
            continue  # an action already inside a cause-and-reaction moment
        if merged and m["reaction"] and merged[-1]["reaction"] and m["cause"] and merged[-1]["cause"] \
                and m["cause"]["t"] == merged[-1]["cause"]["t"]:
            p = merged[-1]  # two reactions to one cause: one moment
            p["t1"] = max(p["t1"], m["t1"])
            p["signals"] += m["signals"]
            p["score"] = round(p["score"] + m["score"] / 2, 2)
            continue
        merged.append(m)
    ranked = sorted(merged, key=lambda m: -m["score"])
    for i, m in enumerate(merged):
        m["id"] = f"m{i + 1:02d}"
        # a star needs someone reacting: motion alone is as often waves, a swinging camera or cloth on the lens
        m["star"] = m in ranked[:star] and m["score"] >= min_star_score and m["reaction"] is not None
    return merged


def covered(t: float, spans: list[tuple[float, float]]) -> bool:
    return any(a - 1e-6 <= t <= b + 1e-6 for a, b in spans)


def content_problems(shots: list[dict], moments_by_clip: dict, dropped: list[dict], claimed: list[str],
                     clip_key) -> list[str]:
    """Content first: a starred moment in the film's source range is in the cut, cause and reaction together, unless
    `dropped_moments` names it with a reason and the operator's approval. A claimed moment must be in the cut."""
    probs = []
    by_clip: dict[str, list[tuple[float, float]]] = {}
    for s in shots:
        src = s.get("source") or s  # a pre-baked clip names its camera clip and seconds under "source"
        if s.get("still") or not src.get("src"):
            continue
        by_clip.setdefault(clip_key(str(src["src"])), []).append((float(src["in"]), float(src["out"])))
    ok_drop = {d.get("id") for d in dropped
               if d.get("reason") and str(d.get("approved_by", "")).strip().lower() == "operator"}
    for d in dropped:
        if d.get("id") not in ok_drop:
            probs.append(f"dropped moment {d.get('id')}: needs a reason and approved_by \"operator\"")
    seen_ids = set()
    for key, spans in by_clip.items():
        data = moments_by_clip.get(key)
        if data is None:
            probs.append(f"no moments for clip {key}: run `vlog.py moments` before listing (content first)")
            continue
        lo, hi = min(a for a, _ in spans), max(b for _, b in spans)
        for m in data.get("moments", []):
            mid = f"{key}:{m['id']}"
            cause = (m.get("cause") or {}).get("t")
            react = (m.get("reaction") or {}).get("t")
            has_cause = cause is not None and covered(float(cause), spans)
            has_react = react is not None and covered(float(react), spans)
            if has_cause or has_react:
                seen_ids.add(mid)
                seen_ids.add(m["id"])
            if react is not None and cause is not None and has_react and not has_cause:
                probs.append(f"moment {mid} ({m['reaction'].get('kind')} at {react}s): the reaction is kept without "
                             f"its cause at {cause}s")
            if not m.get("star"):
                continue
            inside = [t for t in (cause, react) if t is not None and lo <= float(t) <= hi]
            if inside and not (has_cause or has_react) and mid not in ok_drop and m["id"] not in ok_drop:
                what = (m.get("reaction") or m.get("cause") or {}).get("kind", "moment")
                probs.append(f"starred moment {mid} ({what}, {m['t0']}-{m['t1']}s) is in the source range but not in "
                             f"the cut: keep it, or list it under dropped_moments with the operator's approval")
    for c in claimed:
        if c not in seen_ids:
            probs.append(f"the list claims moment {c}, but no shot holds it")
    return probs
