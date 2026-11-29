#!/usr/bin/env python3
"""The tickets eval checks are deterministic: each passes its good run and fails each wrong one.

selftest/<NN>-<good|bad>-<case>/ is a fake run of scenario NN: `files/` (what the agent wrote over the fixture) and
`out.txt` (its reply).

    python3 skills/plan/evals/test_checks.py
"""

import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


def check(case: Path) -> subprocess.CompletedProcess:
    scenario = next(HERE.glob(case.name[:2] + "-*/checks.sh")).parent
    work = Path(tempfile.mkdtemp())
    orig, run = work / "orig", work / "run"
    for d in (orig, run):
        shutil.copytree(scenario / "fixture", d)
    if (case / "files").is_dir():
        shutil.copytree(case / "files", run, dirs_exist_ok=True)
    reply = case / "out.txt"
    (work / "out.txt").write_text(reply.read_text() if reply.is_file() else "done\n")
    env = {"PATH": os.environ["PATH"], "EVAL_OUTPUT": str(work / "out.txt"), "EVAL_ORIG": str(orig)}
    done = subprocess.run(
        ["bash", str(scenario / "checks.sh")], cwd=run, env=env, capture_output=True, text=True
    )
    shutil.rmtree(work)
    return done


class Checks(unittest.TestCase):
    def test_each_good_run_passes_and_each_bad_run_fails(self) -> None:
        cases = sorted(p for p in (HERE / "selftest").iterdir() if p.is_dir())
        self.assertGreater(len(cases), 20)
        for case in cases:
            with self.subTest(case.name):
                done = check(case)
                if "-good" in case.name:
                    self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
                else:
                    self.assertNotEqual(done.returncode, 0, f"{case.name} passed")
                    self.assertTrue(done.stdout.startswith("FAIL: "), done.stdout + done.stderr)


if __name__ == "__main__":
    unittest.main()
