#!/usr/bin/env python3
"""PreToolUse guard — refuse `gh pr merge` while the PR has unresolved review
threads (including the code-review bot's non-blocking inline comments).

This stops an agent (or you) from merging before the review comments are
addressed — the exact failure that let vd-cli #32 merge with 9 open findings.

Contract (Claude Code PreToolUse): reads `{tool_name, tool_input}` JSON on
stdin; exit 2 + stderr blocks the tool; exit 0 allows. Fail-open on any error
(GitHub branch protection is the reliable server-side backstop). Stdlib only.
"""
import json
import os
import re
import shlex
import subprocess
import sys

# The flags of `gh pr merge` that take a value, plus the inherited -R/--repo.
VALUE_FLAG = re.compile(
    r"--(?:author-email|body|body-file|match-head-commit|subject|repo)(?==|$)|-[dmrs]*[AbFtR]")


def gh(args, cwd=None, timeout=15):
    r = subprocess.run(["gh"] + args, capture_output=True, text=True, timeout=timeout, cwd=cwd)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip())
    return r.stdout.strip()


def tool_name(data):
    name = data.get("tool_name") or data.get("toolName") or ""
    aliases = {
        "run_terminal_command": "Bash",
        "bash": "Bash",
        "Bash": "Bash",
    }
    return aliases.get(name, aliases.get(str(name).lower(), name))


def tool_input(data):
    value = data.get("tool_input")
    if isinstance(value, dict):
        return value
    value = data.get("toolInput")
    return value if isinstance(value, dict) else {}


def commands(cmd):
    """Split a shell command line into simple commands (lists of words), redirections dropped."""
    text = re.sub(r"(?<=\s)\d+(?=[<>])", "", cmd.replace("\\\n", " "))  # 2>&1: the 2 is not a PR
    lex = shlex.shlex(text, posix=True, punctuation_chars="();<>|&`\n")
    lex.whitespace, lex.whitespace_split, lex.commenters = " \t\r", True, ""
    found, redirect = [[]], False
    try:
        for tok in lex:
            if tok and not tok.strip(lex.punctuation_chars):
                redirect = "<" in tok or ">" in tok
                if not redirect:
                    found.append([])
            elif redirect:
                redirect = False
            else:
                found[-1].append(tok)
    except ValueError:  # an unbalanced quote, as in heredoc prose
        if "\n" in cmd:
            return [c for line in cmd.split("\n") for c in commands(line)]
    return found


def merges(cmd, cwd):
    """Yield (target, repo, cwd) for each `gh pr merge`; target None means the current branch."""
    for words in commands(cmd):
        if words[:1] == ["cd"] and len(words) > 1:
            cwd = os.path.join(cwd or "", os.path.expanduser(words[1]))
            continue
        at = next((i for i, w in enumerate(words) if os.path.basename(w) == "gh"), None)
        if at is None:
            for w in words:
                if "gh " in w:  # bash -lc "gh pr merge 77"
                    yield from merges(w, cwd)
            continue
        args, names, repo = iter(words[at + 1:]), [], None
        for arg in args:
            flag = VALUE_FLAG.match(arg)
            if flag:
                value = arg[flag.end():] or next(args, "")
                if flag.group().endswith(("--repo", "R")):
                    repo = value.lstrip("=")
            elif re.match(r"#(?!\d+$)", arg):
                break
            elif not arg.startswith("-"):
                names.append(arg)
        if names[:2] == ["pr", "merge"]:
            yield (names[2] if len(names) > 2 else None), repo, cwd


def main():
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0
    if not isinstance(data, dict):
        return 0
    if tool_name(data) != "Bash":
        return 0
    cmd = tool_input(data).get("command", "") or ""
    for target, repo, cwd in merges(cmd, (data.get("cwd") or "").strip() or None):
        try:
            # gh resolves the target, so the PR checked is the one it would merge.
            pr = json.loads(gh(["pr", "view"] + ([target] if target else []) + (["-R", repo] if repo else [])
                               + ["--json", "number,url"], cwd))
            num = pr["number"]
            host, owner, name = re.match(r"https?://([^/]+)/([^/]+)/([^/]+)/pull/", pr["url"]).groups()
            q = ("query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){"
                 "pullRequest(number:$n){reviewThreads(first:100){nodes{isResolved isOutdated}}}}}")
            n = gh(["api", "graphql", "--hostname", host, "-f", "query=" + q, "-f", "o=" + owner, "-f", "r=" + name,
                    "-F", "n=" + str(num),
                    "--jq", "[.data.repository.pullRequest.reviewThreads.nodes[]"
                            "|select(.isResolved==false and .isOutdated==false)]|length"], cwd)
            unresolved = int(n or 0)
        except Exception:
            continue  # fail-open

        if unresolved > 0:
            sys.stderr.write(
                f"\nBLOCKED: PR #{num} has {unresolved} unresolved review thread(s).\n"
                f"  Review:  gh pr view {pr['url']} --comments\n"
                f"           gh api repos/{owner}/{name}/pulls/{num}/comments --jq '.[].body'\n"
                f"  Then resolve every thread before merging.\n")
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
