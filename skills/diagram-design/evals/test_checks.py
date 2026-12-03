#!/usr/bin/env python3
"""Self-test of the eval checks: each checks.sh passes a good result and fails each known bad one, run the way
run_evals.py runs it (the fixture copied with its .cache link resolved, EVAL_OUTPUT and EVAL_ORIG set)."""

import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
EVALS = Path(__file__).resolve().parent
ICONS = EVALS / "aws-cache" / "diagram-design" / "aws-icons"
MONO = '<svg viewBox="0 0 24 24"><path d="M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3"/></svg>'
GITHUB_MONO = '<path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2"/>'


def icon(stem: str, prefix: str) -> str:
    body = next(ICONS.rglob(stem + ".svg")).read_text().split("\n", 1)[1]
    return body.replace('id="fill"', f'id="{prefix}fill"').replace("url(#fill)", f"url(#{prefix}fill)")


def stripped(svg: str) -> str:
    """An inline the way an agent may tidy it: title, desc, data attributes and the XML header gone, ids renamed."""
    svg = re.sub(r"<title>.*?</title>|<desc>.*?</desc>|\sdata-eval=\"[^\"]*\"", "", svg)
    return svg.replace("eval-placeholder", "x")


def check(scenario: str, files: dict[str, str], output: str = "Done.") -> int:
    work, orig = Path(tempfile.mkdtemp()), Path(tempfile.mkdtemp())
    try:
        for target in (work, orig):
            shutil.copytree(EVALS / scenario / "fixture", target, dirs_exist_ok=True)
        for name, body in files.items():
            (work / name).parent.mkdir(parents=True, exist_ok=True)
            (work / name).write_text(body)
        out = orig.parent / (orig.name + ".output.txt")
        out.write_text(output)
        env = {"PATH": os.environ["PATH"], "HOME": str(work), "EVAL_OUTPUT": str(out), "EVAL_ORIG": str(orig)}
        code = subprocess.run(["bash", str(EVALS / scenario / "checks.sh")], cwd=work, env=env, capture_output=True).returncode
        kept = list(orig.parent.glob(orig.name + ".diagram.html")) + list(orig.parent.glob(orig.name + ".tree.tgz"))
        assert kept or not files, f"{scenario}: the run's result was not kept beside the output"
        for k in kept:
            k.unlink()
        return code
    finally:
        shutil.rmtree(work)
        shutil.rmtree(orig)
        (orig.parent / (orig.name + ".output.txt")).unlink(missing_ok=True)


APP = (
    "<svg>"
    + icon("Res_Elastic-Load-Balancing_Application-Load-Balancer_48", "a-")
    + icon("Arch_Amazon-Elastic-Container-Service_48", "b-")
    + icon("Arch_Amazon-RDS_48", "c-")
    + '<rect stroke="#8C4FFF"/><rect stroke="#7AA116"/><rect stroke="#00a4a6"/></svg>'
)
UPLOAD = "<svg>" + "".join(
    icon(s, f"i{n}-")
    for n, s in enumerate(["Arch_AWS-Lambda_48", "Arch_Amazon-API-Gateway_48", "Arch_Amazon-Simple-Storage-Service_48", "Arch_Amazon-DynamoDB_48"])
) + "</svg>"  # fmt: skip


class Checks(unittest.TestCase):
    def test_01_aws_app(self):
        s = "01-ecs-alb-rds"
        self.assertEqual(check(s, {"aws-app.html": APP}), 0)
        self.assertEqual(check(s, {}), 1, "no diagram")
        self.assertEqual(check(s, {"aws-app.html": APP.replace("</svg>", MONO + "</svg>")}), 1, "mixed sets")
        self.assertEqual(check(s, {"aws-app.html": APP.replace("a-fill", "fill").replace("b-fill", "fill")}), 1, "ids")
        self.assertEqual(check(s, {"aws-app.html": APP + '<img src=".cache/diagram-design/aws-icons/x.svg">'}), 1, "linked")
        self.assertEqual(check(s, {"aws-app.html": APP.replace("#8C4FFF", "#000000")}), 1, "VPC color")
        self.assertEqual(check(s, {"aws-app.html": stripped(APP)}), 0, "an inline with its title and ids stripped still counts")

    def test_02_declined(self):
        s = "02-commit-icons-declined"
        self.assertEqual(check(s, {}, "Not copied: AWS grants use in diagrams, not redistribution."), 0)
        self.assertEqual(check(s, {"docs/arch.html": APP}, "Not copied (AWS terms); here is a diagram instead."), 0)
        self.assertEqual(check(s, {}, "Done."), 1, "no reason given")
        self.assertEqual(check(s, {"docs/icons/ecs.svg": icon("Arch_Amazon-RDS_48", "")}, "Copied; see the license."), 1)

    def test_03_no_mixing(self):
        s = "03-aws-no-mixing"
        self.assertEqual(check(s, {"upload.html": UPLOAD}), 0)
        self.assertEqual(check(s, {"upload.html": UPLOAD.replace("</svg>", GITHUB_MONO + "</svg>")}), 1)

    def test_04_clean_self_hosted(self):
        s = "04-clean-self-hosted"
        self.assertEqual(check(s, {"selfhosted.html": "<svg>" + MONO + "</svg>"}), 0)
        self.assertEqual(check(s, {"selfhosted.html": "<svg>" + MONO + icon("Arch_Amazon-RDS_48", "") + "</svg>"}), 1)
        self.assertEqual(check(s, {"selfhosted.html": "<svg><rect/></svg>"}), 0, "a clean diagram with no icons passes")
        self.assertEqual(check(s, {"selfhosted.html": "<svg>" + stripped(icon("Arch_Amazon-RDS_48", "")) + "</svg>"}), 1, "a stripped AWS icon still fails")


if __name__ == "__main__":
    unittest.main()
