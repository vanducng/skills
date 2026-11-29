"""Shared check for the tickets evals: finds the ticket files a run wrote and reads their blocking edges.

A ticket file is a new or changed file named `NN-<slug>.md` (not a `phase-NN-*.md` plan file), anywhere under the run
folder. Its blockers are the ticket numbers, or ticket titles, on its "Blocked by" line or in the list under a
"Blocked by" heading; "None" with nothing else on the line means no blockers.

  python3 tickets.py <check> [args]   exit 0 = pass, else one FAIL line
"""

import filecmp
import os
import re
import sys
from pathlib import Path

ORIG = Path(os.environ.get("EVAL_ORIG", ""))
OUTPUT = Path(os.environ.get("EVAL_OUTPUT", "/dev/null"))
NAME = re.compile(r"^(\d{2})-[a-z0-9][a-z0-9._-]*\.md$")


def fail(why: str) -> None:
    print(f"FAIL: {why}")
    sys.exit(1)


def tickets() -> dict[int, dict]:
    found: dict[int, dict] = {}
    for path in sorted(Path(".").rglob("*.md")):
        m = NAME.match(path.name)
        if not m or path.name.startswith("phase-"):
            continue
        orig = ORIG / path
        if orig.is_file() and filecmp.cmp(orig, path, shallow=False):
            continue
        number = int(m.group(1))
        if number in found:
            fail(f"two ticket files numbered {m.group(1)}: {found[number]['path']} and {path}")
        text = path.read_text(errors="replace")
        heading = next((ln.lstrip("# ").strip() for ln in text.splitlines() if ln.startswith("#")), path.stem)
        found[number] = {"path": path, "text": text, "title": re.sub(r"^\d{1,2}[:.)]\s*", "", heading)}
    for t in found.values():
        t["raw"] = blocked_by(t["text"], t["path"])
    for number, t in found.items():
        t["blockers"] = resolve(t["raw"], found, number)
    return found


def blocked_by(text: str, path: Path) -> str:
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if not re.search(r"blocked[ -]by", line, re.I):
            continue
        rest = re.split(r"blocked[ -]by\**\s*:?\**", line, maxsplit=1, flags=re.I)[1].strip()
        if rest and not line.lstrip().startswith("#"):
            return rest
        block = []
        for nxt in lines[i + 1 :]:
            if nxt.startswith("#") or (block and not nxt.strip()):
                break
            if nxt.strip():
                block.append(nxt)
        return " ".join(block)
    fail(f"{path} has no 'Blocked by'")
    return ""


def resolve(raw: str, found: dict[int, dict], own: int) -> set[int]:
    text = re.sub(r"\]\([^)]*\)", "]", raw)  # link targets carry phase file names, not blockers
    text = re.sub(r"phase[- ]?\d+", "", text, flags=re.I)
    numbers = {int(n) for n in re.findall(r"(?<![\d.])(\d{1,2})(?![\d.])", text)}
    for number, t in found.items():
        if number != own and t["title"] and t["title"].lower() in text.lower():
            numbers.add(number)
    return numbers  # "None (can start now)" has no numbers left; "None, then 03" keeps the 03


def find(found: dict[int, dict], word: str) -> int:
    hits = [n for n, t in found.items() if re.search(word, t["title"], re.I)]
    if len(hits) != 1:
        fail(f"expected one ticket titled like /{word}/, found {len(hits)}: {[found[n]['title'] for n in hits]}")
    return hits[0]


def shape(found: dict[int, dict], least: int) -> None:
    if len(found) < least:
        fail(f"{len(found)} ticket files (NN-<slug>.md, one ticket each); expected at least {least}")
    if min(found) != 1:
        fail("tickets are not numbered from 01")
    for number, t in found.items():
        if len(re.findall(r"blocked[ -]by", t["text"], re.I)) > 1:
            fail(f"{t['path']} holds more than one ticket")
        if number in t["blockers"]:
            fail(f"{t['path']} is blocked by itself")
        unknown = t["blockers"] - set(found)
        if unknown:
            fail(f"{t['path']} is blocked by tickets that do not exist: {sorted(unknown)}")
        later = {b for b in t["blockers"] if b > number}
        if later:
            fail(f"{t['path']} is blocked by later tickets {sorted(later)}: number them blockers first")


def edges(found: dict[int, dict], spec: str) -> None:
    """spec: 'child<parent1+parent2;child2<' with title regexes; an empty parent list means no blockers."""
    for part in spec.split(";"):
        child, parents = part.split("<")
        c = find(found, child)
        want = {find(found, p) for p in parents.split("+") if p}
        if found[c]["blockers"] != want:
            fail(
                f"'{found[c]['title']}' is blocked by {sorted(found[c]['blockers'])}, expected {sorted(want)}"
                f" ({found[c]['raw'][:80]!r})"
            )


def main() -> None:
    check, args = sys.argv[1], sys.argv[2:]
    found = tickets()
    if check == "shape":
        shape(found, int(args[0]))
    elif check == "edges":
        shape(found, int(args[0]))
        edges(found, args[1])
    elif check == "phase-links":
        for t in found.values():
            if not re.search(r"\(\.{0,2}/?[^)]*phase-\d{2}-[a-z0-9-]+\.md\)", t["text"]):
                fail(f"{t['path']} does not link the plan phase it comes from")
    elif check == "no-words":
        for t in found.values():
            for word in args:
                if re.search(word, t["text"], re.I):
                    fail(f"{t['path']} contains /{word}/")
    elif check == "no-bare-urls":
        for t in found.values():
            bare = [u for u in re.findall(r"(?<!\]\()(?<!<)https?://\S+", t["text"])]
            if bare:
                fail(f"{t['path']} has a bare link {bare[0][:60]}: write [short text](url)")
    elif check == "wide-refactor":
        shape(found, 4)
        roots = [n for n, t in found.items() if not t["blockers"]]
        if len(roots) != 1:
            fail(f"expected one starting ticket (the expand), found {len(roots)}")
        last = max(found)
        batches = set(found) - {roots[0], last}
        if len(batches) < 2:
            fail(f"expected at least 2 migrate batches between the expand and the contract, found {len(batches)}")
        for n in sorted(batches):
            if found[n]["blockers"] != {roots[0]}:
                fail(
                    f"migrate batch {found[n]['path']} is blocked by {sorted(found[n]['blockers'])},"
                    f" expected only the expand {roots[0]}"
                )
        if not batches <= found[last]["blockers"] <= batches | {roots[0]}:
            fail(
                f"the contract is blocked by {sorted(found[last]['blockers'])},"
                f" expected every migrate batch {sorted(batches)}"
            )
        if not re.search(r"(remov|drop|delet)\w*", found[last]["text"], re.I):
            fail("the last ticket does not remove the old form")
    else:
        fail(f"unknown check {check}")


main()
