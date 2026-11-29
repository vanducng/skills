"""tilt.py SRC ROTATE S:E [S:E ...] -> one JSON line: the picture's tilt in each source window, from the camera's own
gravity (the accelerometer in an Insta360 X-series file), or null when the file has no accelerometer.

Tilt is the angle of true up from the picture's vertical, in degrees; + means the picture is turned counter-clockwise,
and a flat shot is levelled with view.roll = -tilt. ROTATE is the shot's view.rotate (0, 90, -90 or 180): the tilt is
taken after that turn. Gravity is smoothed over 0.4 s so walking sway does not count; per window the mean and the
worst value. Run with uv: uv run --no-project --with telemetry-parser --with numpy python3 tilt.py ...
"""
import json
import sys

import numpy as np
import telemetry_parser as tp

SENSOR_TO_CAMERA = np.array([[0, 0, 1], [0, -1, 0], [-1, 0, 0]], float)  # X5: camera x right, y up, z forward


def gravity(src: str):
    t = tp.Parser(src).telemetry()
    acc = t[0].get("Accelerometer") if t else None
    if not acc or not acc.get("Data"):
        return None, None
    rows = np.array([[r["t"], r["x"], r["y"], r["z"]] for r in acc["Data"]], float)
    up = rows[:, 1:] @ SENSOR_TO_CAMERA.T
    rate = len(rows) / max(1e-6, rows[-1, 0] - rows[0, 0])
    k = max(1, int(rate * 0.4))
    ker = np.ones(k) / k
    up = np.stack([np.convolve(np.pad(up[:, i], (k // 2, k - k // 2 - 1), mode="edge"), ker, mode="valid")
                   for i in range(3)], 1)
    return rows[:, 0], up


def tilt_deg(up: np.ndarray, rotate: int) -> np.ndarray:
    x, y = up[:, 0], up[:, 1]
    x, y = {0: (x, y), 90: (y, -x), -90: (-y, x), 270: (-y, x), 180: (-x, -y)}[rotate]
    return (np.degrees(np.arctan2(x, y)) + 180) % 360 - 180


def main() -> None:
    src, rotate, wins = sys.argv[1], int(float(sys.argv[2])), [tuple(map(float, w.split(":"))) for w in sys.argv[3:]]
    t, up = gravity(src)
    out = []
    for a, b in wins:
        m = None if t is None else (t >= a) & (t < b)
        if m is None or not m.any():
            out.append(None)
            continue
        ang = tilt_deg(up[m], rotate)
        out.append({"mean": round(float(ang.mean()), 1), "worst": round(float(ang[np.argmax(np.abs(ang))]), 1)})
    print(json.dumps(out))


if __name__ == "__main__":
    main()
