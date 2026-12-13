#!/usr/bin/env python3
"""Contract checks for the prototype skill: five gated steps, named outputs, source credit."""
from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = (ROOT / "SKILL.md").read_text(encoding="utf-8")
BUILD = (ROOT / "references" / "build-plan.md").read_text(encoding="utf-8")
PITFALLS = (ROOT / "references" / "pitfalls.md").read_text(encoding="utf-8")


class Frontmatter(unittest.TestCase):
    def test_name_and_triggers(self) -> None:
        m = re.match(r"^---\s*\n(.*?)\n---\s*\n", SKILL, re.DOTALL)
        self.assertIsNotNone(m)
        fm = m.group(1)
        self.assertIn("name: prototype", fm)
        desc = next(line for line in fm.splitlines() if line.startswith("description:"))
        for phrase in (
            "before writing a spec",
            "prototype first",
            "design first",
            "don't write a spec",
            "replace specs with designs",
        ):
            self.assertIn(phrase, desc)
        self.assertIn("Chris Ashby", fm)
        self.assertIn("https://www.youtube.com/watch?v=ddcydLvfvTo", fm)


class Steps(unittest.TestCase):
    def test_five_outputs_in_order(self) -> None:
        outputs = [
            "Output: a 3-line brief",
            "Output: one chosen style",
            "Output: journey map",
            "Output: clickable prototype",
            "Output: a plan the agent cannot misread",
        ]
        positions = [SKILL.index(item) for item in outputs]
        self.assertEqual(positions, sorted(positions))

    def test_each_step_has_a_gate(self) -> None:
        self.assertGreaterEqual(SKILL.count("**Gate:**"), 5)
        self.assertIn("Wait for an explicit yes", SKILL)

    def test_does_not_write_app_code(self) -> None:
        self.assertIn("No production source", SKILL)
        self.assertIn("This skill does not write app code", SKILL)


class BuildPlan(unittest.TestCase):
    def test_generic_prompt_and_ashby_original(self) -> None:
        self.assertIn("Here's the tech stack:", BUILD)
        self.assertIn("recommend an auth/database approach that aligns with the app", BUILD)
        self.assertIn("Swift", BUILD)
        self.assertIn("RevenueCat for payments", BUILD)
        self.assertIn("Stack table: Layer / Choice / Why", BUILD)
        self.assertIn("Data model", BUILD)
        self.assertIn("starting at phase 0", BUILD)
        self.assertIn("every task points at its screen", BUILD)

    def test_review_then_handoff(self) -> None:
        self.assertIn("Do **not** start phase 0 in this skill", BUILD)
        self.assertIn("`vd:cook`", BUILD)


class Pitfalls(unittest.TestCase):
    def test_tool_agnostic_and_claude_design_note(self) -> None:
        self.assertIn("`/design`", PITFALLS)
        self.assertIn("Claude Code", PITFALLS)
        self.assertIn("This skill does not require that", PITFALLS)

    def test_limits_are_stated(self) -> None:
        self.assertIn("not the finished build", PITFALLS)
        self.assertIn("10 times better", PITFALLS)
        self.assertIn("no measurements", PITFALLS)


if __name__ == "__main__":
    unittest.main()
