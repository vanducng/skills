#!/usr/bin/env python3
"""Check an architecture document written by the architect skill.

  check.py <file-or-dir> --repo <root>   exit 0 = clean, 1 = errors, 2 = usage
  check.py --self-test

Rules checked (the format is in references/labels.md and assets/templates/):
  pass      one `Pass: scan|focus|full|target` line
  sections  the sections the pass needs exist, and none is empty
  labels    every fact carries a label; [Confirmed: ...] cites a path
  paths     every cited path exists under --repo, and a cited line is inside the file
  findings  each row has evidence, impact, a severity and a label; six rows at most in a scan or focus pass
  target    new parts are [Proposed]; decisions are listed
Stdlib only.
"""
import argparse
import re
import sys
import tempfile
from pathlib import Path

PASSES = ("scan", "focus", "full", "target")
LABELS = ("Confirmed", "Inferred", "Assumed", "Unknown", "Proposed")
SEVERITIES = ("Critical", "High", "Medium", "Low")
MAX_FINDINGS = 6  # scan and focus; a longer list buries the ones that matter
NEEDED = {
    "scan": ["Facts", "Findings", "Open questions", "Risks", "Next actions"],
    "focus": ["Facts", "Findings", "Open questions", "Risks", "Next actions"],
    "full": ["Facts", "Findings", "Open questions", "Risks", "Next actions"],
    "target": ["Today", "Requirements", "Target", "Decisions needing approval", "Open questions", "Risks"],
}
NONE = re.compile(r"none identified", re.I)
LABEL = re.compile(r"\[(%s)(?::\s*([^\]]*))?\]" % "|".join(LABELS))
TICK = re.compile(r"`([^`\n]+)`")
PATHISH = re.compile(r"^[\w.@~+-]+(/[\w.@~+-]+)*/?(:\d+(-\d+)?)?$")


def split_sections(text):
    """[(heading, level, body)] for ## and ### headings; text before the first heading is ('', 0, ...)."""
    out, name, level, buf, fence = [], "", 0, [], False
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            fence = not fence
        m = None if fence else re.match(r"^(#{2,3})\s+(.*?)\s*#*$", line)
        if m:
            out.append((name, level, "\n".join(buf)))
            name, level, buf = m.group(2).strip(), len(m.group(1)), []
        else:
            buf.append(line)
    out.append((name, level, "\n".join(buf)))
    return out


def cited_paths(fragment):
    """Backticked tokens that look like a path: have a slash or a file extension."""
    for tok in TICK.findall(fragment):
        tok = tok.strip()
        if PATHISH.match(tok) and ("/" in tok or re.search(r"\.\w{1,6}(:\d|$)", tok)):
            yield tok


def path_error(tok, repo):
    m = re.match(r"^(.*?)(?::(\d+)(?:-(\d+))?)?$", tok)
    rel, lo, hi = m.group(1), m.group(2), m.group(3)
    target = (repo / rel).resolve()
    if repo.resolve() not in (target, *target.parents) or not target.exists():
        return f"cites `{tok}`, which does not exist in the repository"
    if lo and target.is_file():
        try:
            n = sum(1 for _ in target.open(errors="replace"))
        except OSError:
            return None
        if int(hi or lo) > n:
            return f"cites `{tok}`, but the file has {n} lines"
    return None


def table_rows(body):
    """(header cells, [row cells]) of the first markdown table in body, or (None, [])."""
    lines = [l.strip() for l in body.splitlines() if l.strip().startswith("|")]
    if len(lines) < 2:
        return None, []
    cells = lambda l: [c.strip() for c in l.strip("|").split("|")]
    rows = [cells(l) for l in lines[2:] if not set(l) <= set("|-: ")]
    return cells(lines[0]), rows


def find(sections, name):
    for heading, _, body in sections:
        if heading.lower() == name.lower():
            return body
    return None


def check_text(text, repo, where):
    errs = []
    err = lambda msg: errs.append(f"{where}: {msg}")
    sections = split_sections(text)

    passes = re.findall(r"^Pass:\s*\**\s*(\w+)", text, re.M)
    level = passes[0].lower() if passes else None
    if level not in PASSES:
        err("no `Pass: scan|focus|full|target` line" if not passes else f"unknown pass `{passes[0]}`")
        level = None

    # A parent heading that only holds sub-headings is not empty.
    for i, (heading, lvl, body) in enumerate(sections):
        has_child = i + 1 < len(sections) and sections[i + 1][1] > lvl
        if heading and not body.strip() and not has_child:
            err(f"section `{heading}` is empty; write `None identified`")

    for name in NEEDED.get(level, []):
        if find(sections, name) is None:
            err(f"pass `{level}` needs a `## {name}` section")

    for m in LABEL.finditer(text):
        label, cite = m.group(1), (m.group(2) or "").strip()
        if label == "Confirmed":
            # A bare [Confirmed] is fine on a line that cites its file elsewhere (a table row with an Evidence cell).
            line = text[text.rfind("\n", 0, m.start()) + 1 : (text.find("\n", m.end()) + 1 or len(text) + 1) - 1]
            paths = list(cited_paths(cite)) or list(cited_paths(line))
            if not paths and not re.search(r"\buser\b|\boperator\b|\bowner\b", cite, re.I):
                err(f"`{m.group(0)}` cites no file; name the path, or say who stated it")
        for tok in cited_paths(cite):
            problem = path_error(tok, repo)
            if problem:
                err(problem)

    facts = find(sections, "Facts")
    if facts is not None and not NONE.search(facts):
        for line in facts.splitlines():
            if re.match(r"^\s*[-*]\s+\S", line) and not LABEL.search(line):
                err(f"fact without a label: {line.strip()[:70]}")

    read = find(sections, "Evidence read")
    for tok in cited_paths(read or ""):
        problem = path_error(tok, repo)
        if problem:
            err(problem)

    findings = find(sections, "Findings")
    if findings is not None and not NONE.search(findings):
        header, rows = table_rows(findings)
        if header is None or not rows:
            err("`## Findings` needs the findings table, or `None identified`")
        else:
            if level in ("scan", "focus") and len(rows) > MAX_FINDINGS:
                err(f"{len(rows)} findings in a {level} pass; keep the {MAX_FINDINGS} that matter most and list the rest as places to look under Next actions")
            col = {h.lower().split(" (")[0]: i for i, h in enumerate(header)}
            for need in ("evidence", "impact", "severity", "label"):
                if need not in col:
                    err(f"findings table has no `{need.capitalize()}` column")
            if all(k in col for k in ("evidence", "impact", "severity", "label")):
                for n, row in enumerate(rows, 1):
                    get = lambda k: row[col[k]] if col[k] < len(row) else ""
                    if not get("impact"):
                        err(f"finding {n} has no impact")
                    if get("severity").strip("`* ") not in SEVERITIES:
                        err(f"finding {n} severity `{get('severity')}` is not one of {', '.join(SEVERITIES)}")
                    if get("label").strip("`*[] ") not in ("Confirmed", "Inferred"):
                        err(f"finding {n} label `{get('label')}` is not Confirmed or Inferred")
                    paths = list(cited_paths(get("evidence")))
                    if not paths:
                        err(f"finding {n} cites no file as evidence")
                    for tok in paths:
                        problem = path_error(tok, repo)
                        if problem:
                            err(f"finding {n} {problem}")

    if level == "target":
        target = find(sections, "Target") or ""
        if "[Proposed]" not in target and not NONE.search(target):
            err("`## Target` marks nothing `[Proposed]`; every new or changed part needs the label")
        decisions = find(sections, "Decisions needing approval") or ""
        if decisions.strip() and not NONE.search(decisions) and table_rows(decisions)[0] is None:
            err("`## Decisions needing approval` needs the decisions table, or `None identified`")
    return errs


def check_path(target, repo):
    files = sorted(target.rglob("*.md")) if target.is_dir() else [target]
    if not files:
        return [f"{target}: no markdown files"]
    if target.is_dir():
        # A document set is checked as one text: the pass line and the sections may sit in different files.
        text = "\n\n".join(f.read_text(errors="replace") for f in files)
        return check_text(text, repo, str(target))
    return check_text(files[0].read_text(errors="replace"), repo, str(files[0]))


GOOD = """# Architecture note: orders
Pass: scan - one module, no boundary change
## Evidence read
- `src/a.js` - entry
## Facts
- Orders are kept in a file [Confirmed: `src/a.js:1`]
- The cache is unused [Inferred]
## Findings
| # | Finding | Kind | Evidence | Impact | Severity | Label | Smallest fix (proposed) |
|---|---|---|---|---|---|---|---|
| 1 | Two tax rates | Flow conflict | `src/a.js:1` | Totals differ | High | Confirmed | One rate |
## Open questions
None identified
## Risks
None identified
## Next actions
- Read the store
"""


ROW = "| 1 | Two tax rates | Flow conflict | `src/a.js:1` | Totals differ | High | Confirmed | One rate |\n"


def self_test():
    with tempfile.TemporaryDirectory() as d:
        repo = Path(d)
        (repo / "src").mkdir()
        (repo / "src" / "a.js").write_text("x\n")
        assert check_text(GOOD, repo, "t") == [], check_text(GOOD, repo, "t")
        cases = {
            "does not exist": GOOD.replace("`src/a.js:1`]", "`src/gone.js`]"),
            "has 1 lines": GOOD.replace("`src/a.js:1`]", "`src/a.js:9`]"),
            "no `Pass:": GOOD.replace("Pass: scan", "Mode: scan"),
            "fact without a label": GOOD.replace(" [Inferred]", ""),
            "is empty": GOOD.replace("## Risks\nNone identified", "## Risks\n"),
            "severity": GOOD.replace("| High |", "| Bad |"),
            "cites no file as evidence": GOOD.replace("| `src/a.js:1` | Totals", "| the code | Totals"),
            "needs a `## Risks`": GOOD.replace("## Risks\nNone identified\n", ""),
            "cites no file; name": GOOD.replace("[Confirmed: `src/a.js:1`]", "[Confirmed]"),
            "OK": GOOD.replace("| High | Confirmed |", "| High | [Confirmed] |"),
            "7 findings in a scan pass": GOOD.replace(ROW, ROW * 7),
        }
        for expect, text in cases.items():
            errs = check_text(text, repo, "t")
            assert (errs == []) if expect == "OK" else any(expect in e for e in errs), (expect, errs)
        target = ("Pass: target\n## Today\n- x [Confirmed: `src/a.js`]\n## Requirements\n- r\n## Target\n- a queue\n"
                  "## Decisions needing approval\nNone identified\n## Open questions\nNone identified\n## Risks\nNone identified\n")
        assert any("[Proposed]" in e for e in check_text(target, repo, "t"))
        assert check_text(target.replace("- a queue", "- a queue [Proposed]"), repo, "t") == []
    print("self-test ok")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("target", nargs="?")
    ap.add_argument("--repo", default=".")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()
    if args.self_test:
        return self_test()
    if not args.target:
        ap.error("give a file or a directory")
    target, repo = Path(args.target), Path(args.repo)
    if not target.exists() or not repo.is_dir():
        print(f"not found: {target if not target.exists() else repo}", file=sys.stderr)
        sys.exit(2)
    errs = check_path(target, repo)
    for e in errs:
        print(e)
    print(f"{len(errs)} error(s)" if errs else "ok")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
