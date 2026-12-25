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
WORD = r"""(?:[^\s'"\\();<>|&]|\\.|'[^']*'|"(?:\\.|[^"\\])*")+"""
TOKEN = re.compile(  # a redirection, a word or an operator
    rf"(?:(?<!\S)\d+|&)?[<>]{{1,3}}[&|-]?[ \t]*{WORD}|(?P<word>{WORD})|(?P<op>(?:&&|\|\|?|[();&\n])\s*)", re.S)
# Substitutions, $'..', eval and a quoted ~ : only a shell can tell the words.
SHELLS = {"sh", "bash", "zsh", "dash", "ssh"}
NEEDS_SHELL = re.compile(r"""\$[('\"]|\$\{[^}]*\s|`|\beval\b|['"\\]~""")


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


def merges(cmd, cwd):
    """List the (target, repo, cwd) of each `gh pr merge`; target None means the current branch.

    Raises ValueError when the text alone does not tell them.
    """
    cmd = re.sub(r"(?m)^\s*#.*$", "", cmd).strip()
    if NEEDS_SHELL.search(cmd) or TOKEN.sub("", cmd).strip():
        raise ValueError(cmd)
    commands, ops, found = [[]], [], []
    for tok in TOKEN.finditer(cmd):
        if tok["op"]:
            ops.append(tok["op"].strip() or ";")
            commands.append([])
        elif tok["word"]:
            if os.path.basename(tok["word"]) == "xargs":  # the number may come from stdin
                raise ValueError(cmd)
            commands[-1] += shlex.split(tok["word"])
    for i, words in enumerate(commands):
        if words[:1] == ["cd"]:
            cwd = os.path.join(cwd or "", os.path.expanduser(" ".join(words[1:])))
            # Anywhere else the cd may be skipped, or run in a subshell or a heredoc body.
            ran = set(ops) <= {"&&"} or i == 0 and ops[0] in ("&&", ";") and "&" not in ops
            if not ran or not os.path.isdir(cwd):
                raise ValueError(cmd)
            continue
        for at, word in enumerate(words):
            if os.path.basename(word) != "gh":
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
                target = names[2] if len(names) > 2 else None
                if re.search(r"[$`{]", (target or "") + (repo or "")):
                    raise ValueError(cmd)
                found.append((target, repo, cwd))
                break
        else:
            for word in words if SHELLS & {os.path.basename(w) for w in words} else []:
                if re.search(r"\bgh\s", word):  # bash -lc "gh pr merge 77"
                    found += merges(word, cwd)
    return found


def merge_by_pattern(cmd, cwd):
    """What to check when `merges` or gh cannot tell: the first number after `gh pr merge`, else the current branch."""
    if not re.search(r"\bgh\s+pr\s+merge\b", cmd):
        return []
    repo = re.search(r"(?:-R|--repo)[=\s]+([^\s|;&]+/[^\s|;&]+)", cmd)
    cd = re.search(r"^\s*cd\s+([^\s|;&]+)\s*&&", cmd)
    if cd and not repo:
        cwd = os.path.join(cwd or "", os.path.expanduser(cd.group(1).strip("'\"")))
    num = re.search(r"\bgh\s+pr\s+merge\b[^|;&\n]*?\b(\d+)\b", cmd)
    return [(num and num.group(1), repo and repo.group(1), cwd)]


def blocked(target, repo, cwd):
    """Say why and return True when the PR gh would merge has unresolved threads. Raises when gh cannot tell."""
    if repo and not target:  # gh refuses -R without a PR
        target = str(json.loads(gh(["pr", "view", "--json", "number"], cwd))["number"])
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
    if unresolved > 0:
        sys.stderr.write(
            f"\nBLOCKED: PR #{num} has {unresolved} unresolved review thread(s).\n"
            f"  Review:  gh pr view {pr['url']} --comments\n"
            f"           gh api repos/{owner}/{name}/pulls/{num}/comments --jq '.[].body'\n"
            f"  Then resolve every thread before merging.\n")
    return unresolved > 0


def main():
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0
    if not isinstance(data, dict):
        return 0
    if tool_name(data) != "Bash":
        return 0
    raw = tool_input(data).get("command", "") or ""
    cmd = raw.replace("\\\n", " ")
    cwd = (data.get("cwd") or "").strip() or None
    try:
        found = merges(cmd, cwd)
    except ValueError:
        found = []
    # A quoted word over several lines is a long body, or stray quotes that hide the merge.
    unsure = not found or any("\n" in (tok["word"] or "") for tok in TOKEN.finditer(cmd))
    for candidate in found:
        try:
            if blocked(*candidate):
                return 2
        except Exception:
            unsure = True
    if unsure:
        for candidate in merge_by_pattern(raw, cwd):
            try:
                if blocked(*candidate):
                    return 2
            except Exception:
                pass  # fail-open
    return 0


if __name__ == "__main__":
    sys.exit(main())
