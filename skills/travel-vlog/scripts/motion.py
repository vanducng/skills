#!/usr/bin/env python3
"""Subject motion of a video with the camera's own motion taken out, for `vlog.py moments`.

uv run --no-project --with numpy --with opencv-python-headless python motion.py VIDEO [FPS]

Prints one line per sampled frame: the time in seconds and the motion energy, the 95th percentile of the dense
optical flow left after the rigid camera fit (RANSAC, as in shake.py), in pixels per second at 320 wide. A throw, a
jump or a wave hitting is a spike; a pan or a shaking hand is fitted out.
"""
import subprocess
import sys

import cv2
import numpy as np

W = 320


def main(video: str, fps: float) -> None:
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                            "-of", "csv=p=0", video], capture_output=True, text=True, check=True)
    w, h = (int(x) for x in probe.stdout.strip().split(",")[:2])
    hh = round(W * h / w / 2) * 2
    p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", video, "-an", "-vf",
                          f"fps={fps},scale={W}:{hh},format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    ys, xs = np.mgrid[0:hh:8, 0:W:8]
    grid = np.stack([xs.ravel(), ys.ravel()], axis=1).astype(np.float32)
    prev, i = None, 0
    while True:
        buf = p.stdout.read(W * hh)
        if len(buf) < W * hh:
            break
        g = np.frombuffer(buf, np.uint8).reshape(hh, W)
        energy = 0.0
        if prev is not None:
            flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            moved = grid + flow[grid[:, 1].astype(int), grid[:, 0].astype(int)]
            m, _ = cv2.estimateAffinePartial2D(grid, moved, method=cv2.RANSAC, ransacReprojThreshold=1.5)
            if m is not None:
                fitted = grid @ m[:, :2].T + m[:, 2]
                residual = np.linalg.norm(moved - fitted, axis=1)
                energy = float(np.percentile(residual, 95)) * fps
        sys.stdout.write(f"{i / fps:.3f} {energy:.2f}\n")
        prev, i = g, i + 1
    p.wait()


if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 10.0)
