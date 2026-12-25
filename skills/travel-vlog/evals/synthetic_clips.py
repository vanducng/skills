#!/usr/bin/env python3
"""Draw a synthetic clip for each edit list: synthetic_clips.py <edit.json>... No real footage belongs in evals/.

Pebbles and posts, one tint per shot, leaning by the shot's tilt_deg or level_read. A shot with neither shows no posts.
"""
import json
import subprocess
import sys
from pathlib import Path

# Per-shot shake in crop pixels; verify measures about 1.7 px of corner jitter for each, and fails at 9 px.
SHAKE = {"kt28-d01-01-arrival": [40, 60, 55, 48, 32, 12, 14, 27, 2, 2, 2, 2, 12, 16, 21, 2, 2]}
BASE_W, BASE_H, CROP_W, CROP_H, POSTS_FROM = 3000, 1000, 852, 480, 950

PEBBLES = ("st(0,floor(X/40));st(1,floor(Y/40));st(2,mod(abs(sin(ld(0)*12.9898+ld(1)*78.233))*43758.5453,1));"
           "st(3,mod(ld(2)*97,1));"
           "if(lt(hypot(mod(X,40)-12-16*ld(2),mod(Y,40)-12-16*ld(3)),6+8*ld(3)),70+150*ld(2),105)")
POSTS = f"if(gt(X,{POSTS_FROM})*lt(mod(X,170),18),35,{PEBBLES})"


def per_shot(shots: list, values: list) -> str:
    return "+".join(f"gte(t,{s['in']})*lt(t,{s['out']})*({v})" for s, v in zip(shots, values))


def draw(edit: Path) -> None:
    e = json.loads(edit.read_text())
    shots, stem, (w, h) = e["shots"], e["stem"], e["size"]
    length = int(shots[-1]["out"] * e["fps"]) / e["fps"]
    lean = [s.get("tilt_deg", (s.get("level_read") or {}).get("deg")) for s in shots]
    shake = per_shot(shots, SHAKE.get(stem, [1] * len(shots)))
    left = per_shot(shots, [f"{20 if d is None else (BASE_W - CROP_W) // 2}+floor(25*(t-{s['in']}))" for s, d in zip(shots, lean)])
    vf = (f"geq=lum='{POSTS}':cb=108:cr=150,loop=-1:1:0,setpts=N/{e['fps']}/TB,"
          f"rotate=a='({per_shot(shots, [d or 0 for d in lean])})*PI/180':c=gray,"
          f"crop={CROP_W}:{CROP_H}:x='{left}+({shake})*sin(2*PI*3.1*t)':y='{(BASE_H - CROP_H) // 2}+0.7*({shake})*sin(2*PI*2.3*t+1)',"
          f"hue=h='{per_shot(shots, [47 * i for i in range(len(shots))])}',scale={w}:{h},"
          f"fade=in:d=0.8,fade=out:st={length - 0.8}:d=0.8,format=yuv420p")
    tone = "0.42*(0.7+0.3*sin(2*PI*1.3*t+2*sin(2*PI*0.17*t)))*sin(2*PI*220*t+3*sin(2*PI*0.4*t))"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    f"nullsrc=s={BASE_W}x{BASE_H}:r={e['fps']}:d={1 / e['fps']},format=yuv444p,{vf}",
                    "-f", "lavfi", "-i", f"aevalsrc='{tone}':s=48000,afade=in:d=0.8,afade=out:st={length - 3}:d=3",
                    "-t", str(length), "-c:v", "libx264", "-crf", "30", "-c:a", "aac", "-b:a", "48k",
                    "-map_metadata", "-1", "-movflags", "+faststart", str(edit.with_suffix(".mp4"))], check=True)


for arg in sys.argv[1:]:
    draw(Path(arg))
