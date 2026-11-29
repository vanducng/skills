#!/usr/bin/env python3
"""Frame-to-frame camera motion of a video, for `vlog.py verify`.

uv run --no-project --with numpy --with opencv-python-headless python shake.py VIDEO

Prints one line per frame: dx dy (pixels at 960 wide) and roll (radians). The motion is the rigid fit (RANSAC) of
tracked corner features, so it follows the background: a child's arm swinging through the frame is an outlier, not
camera shake.
"""
import subprocess
import sys

import cv2
import numpy as np

W = 960


def main(video: str) -> None:
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                            "-of", "csv=p=0", video], capture_output=True, text=True, check=True)
    w, h = (int(x) for x in probe.stdout.strip().split(",")[:2])
    hh = round(W * h / w / 2) * 2
    p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", video, "-an", "-vf", f"scale={W}:{hh},format=gray",
                          "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    prev, out = None, sys.stdout
    while True:
        buf = p.stdout.read(W * hh)
        if len(buf) < W * hh:
            break
        g = np.frombuffer(buf, np.uint8).reshape(hh, W)
        dx = dy = da = 0.0
        if prev is not None:
            pts = cv2.goodFeaturesToTrack(prev, 500, 0.01, 10)
            if pts is not None and len(pts) > 12:
                nxt, ok, _ = cv2.calcOpticalFlowPyrLK(prev, g, pts, None, winSize=(21, 21), maxLevel=3)
                ok = ok.ravel() == 1
                if ok.sum() > 12:
                    m, _ = cv2.estimateAffinePartial2D(pts[ok], nxt[ok], method=cv2.RANSAC, ransacReprojThreshold=2.0)
                    if m is not None:
                        dx, dy, da = float(m[0, 2]), float(m[1, 2]), float(np.arctan2(m[1, 0], m[0, 0]))
        out.write(f"{dx:.3f} {dy:.3f} {da:.6f}\n")
        prev = g
    p.wait()


if __name__ == "__main__":
    main(sys.argv[1])
