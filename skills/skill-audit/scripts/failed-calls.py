#!/usr/bin/env python3
"""Cluster failed tool calls that name a skill's own file, from Claude Code and pi transcripts.

Window counters say how often a session went wrong; this says which skill script failed, and how.
Local only: prints to stdout, masks secret-looking values, home paths, hashes and numbers.
"""

import argparse
import collections
import importlib.util
import json
import pathlib
import re
import sys
import time

SPEC = importlib.util.spec_from_file_location("mine_sessions", pathlib.Path(__file__).with_name("mine-sessions.py"))
m = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(m)

SKILL_FILE = re.compile(r"skills/([a-z0-9_-]+)/((?:scripts|references|assets)/[\w./-]+|SKILL\.md)")
# A secret-looking word hides the rest of its line: a value can be quoted, escaped or hold spaces.
SECRET = re.compile(
    r"(?i)([\w-]*(?:token|secret|passw|passphrase|passcode|sshpass|(?<![a-z])pass(?![a-z])|pwd|bearer|basic(?=\s)|authorization"
    r"|cookie|credential|api_?key|(?<![a-z])key(?![a-z]))[\w-]*[\\\"']*\s*[=:\s]\s*).+")
KNOWN = re.compile(r"\b(?:gh[a-z]_|github_pat_|glpat-|sk-|pk-|xox[a-z]-|AKIA|ASIA|AIza|eyJ)[\w.+/=-]+")
RANDOM = re.compile(r"(?<![\w.+=-])(?=[\w.+=-]*\d)(?=[\w.+=-]*[A-Za-z])[\w.+=-]{24,}")
ADDRESS = re.compile(r"[^\s@/\"'<>]+(?::[^\s@]+)?@[\w.-]+")
HOME_PATH = re.compile(r"/(?:Users|home|Volumes)/[^/\s:'\"]+((?:/[^\s:'\"]+)?)")
HOME_SLUG = re.compile(r"-(?:Users|home)-[^-\s/]+")
SIGNAL = re.compile(r"(?i)error|not found|unknown|invalid|no such|usage:|denied|fail|unexpected|cannot|refus|needs|required")
EXIT_LINE = re.compile(r"\A(?:Command exited with code|Exit code:?) \d+\s*\Z")


def mask(text):
    text = ADDRESS.sub("<address>", SECRET.sub(r"\1<masked>", text))
    text = HOME_PATH.sub(lambda p: "~/.../" + p.group(1).rstrip("/").rsplit("/", 1)[-1] if p.group(1) else "~", text)
    text = RANDOM.sub("<masked>", KNOWN.sub("<masked>", HOME_SLUG.sub("-~", text)))
    return re.sub(r"\d+", "N", re.sub(r"\b[0-9a-f]{7,64}\b", "<hash>", text))


def signature(content):
    lines = [x.strip() for x in "\n".join(m.texts_of(content)).splitlines()]
    lines = [x for x in lines if x and not EXIT_LINE.match(x)]
    return mask(next((x for x in lines if SIGNAL.search(x)), lines[-1] if lines else "(no output)")[:2000])[:160]


def calls_and_results(event):
    """Yield (id, tool, arguments, None) for a call and (id, None, None, (is_error, content)) for its result."""
    message = event.get("message") if isinstance(event, dict) else None
    if not isinstance(message, dict):
        return
    if message.get("role") == "toolResult":
        yield message.get("toolCallId"), None, None, (bool(message.get("isError")), message.get("content"))
    for c in message.get("content") if isinstance(message.get("content"), list) else []:
        if not isinstance(c, dict):
            continue
        if c.get("type") == "toolCall":
            yield c.get("id"), c.get("name"), c.get("arguments"), None
        elif c.get("type") == "tool_use":
            yield c.get("id"), c.get("name"), c.get("input"), None
        elif c.get("type") == "tool_result":
            yield c.get("tool_use_id"), None, None, (bool(c.get("is_error")), c.get("content"))


def scan(paths, cutoff_epoch=0):
    calls, failures = collections.Counter(), collections.defaultdict(collections.Counter)
    for path in paths:
        pending = {}
        try:
            for event in m.iter_lines(path):
                if not isinstance(event, dict) or not m.in_window(event.get("timestamp"), cutoff_epoch, True):
                    continue
                for call_id, tool, arguments, result in calls_and_results(event):
                    if result is None:
                        text = arguments if isinstance(arguments, str) else json.dumps(arguments or {})
                        files = {f"{skill}/{name}" for skill, name in SKILL_FILE.findall(text)}
                        calls.update(files)
                        if files:
                            pending[call_id] = (tool, m.command_of(arguments), files)
                    elif call_id in pending:
                        tool, command, files = pending.pop(call_id)
                        if result[0] and not m.is_probe_exit(tool, command, result[1]):
                            for name in files:
                                failures[name][signature(result[1])] += 1
        except OSError:
            continue
    return calls, failures


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--since", type=int, default=30, metavar="DAYS")
    ap.add_argument("--top", type=int, default=30, metavar="N", help="skill files to print")
    args = ap.parse_args(argv)
    if args.since < 0 or args.top < 1:
        ap.error("--since must be >= 0 and --top >= 1")
    cutoff = time.time() - args.since * 86400 if args.since else 0
    paths = [p for runtime in ("claude", "pi") for p in m.discover(runtime, args.since, cutoff_epoch=cutoff)]
    calls, failures = scan(paths, cutoff)
    for name, found in sorted(failures.items(), key=lambda kv: -sum(kv[1].values()))[:args.top]:
        print(f"\n{name}  {sum(found.values())} failed of {calls[name]}")
        for text, n in found.most_common(5):
            print(f"  x{n} {text}")
    print(f"\n{len(paths)} sessions, {sum(calls.values())} calls that name a skill file")
    return 0


if __name__ == "__main__":
    sys.exit(main())
