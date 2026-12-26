#!/usr/bin/env python3
"""PreToolUse(Bash): block commands that destroy uncommitted or shared work.

Catches the forms agents normally write; it is a seatbelt, not a sandbox.
Commands that lose nothing (reset --hard on a clean tree) pass.
"""
import json
import os
import re
import shlex
import subprocess
import sys

WRAPPERS = {"env", "command", "time", "nohup", "xargs", "exec", "then", "do", "else", "{", "!"}
GIT_VALUE_FLAGS = {"-C", "-c", "--git-dir", "--work-tree", "--namespace"}
MAIN = {"main", "master"}
BROAD_PATHS = {".", "./", ":/", "*", ":"}
HEREDOC = re.compile(r"<<-?\s*(['\"]?)(\w+)\1([^\n]*)\n.*?\n[ \t]*\2(?=\s|\Z)", re.S)


def segments(command):
    command = HEREDOC.sub(r"\3", command).replace("\\\n", " ")
    lexer = shlex.shlex(command, posix=True, punctuation_chars=";&|()\n")
    lexer.whitespace, lexer.whitespace_split, lexer.commenters = " \t\r", True, ""
    try:
        tokens = list(lexer)
    except ValueError:
        return [line.split() for line in re.split(r"[\n;&|()]+", command) if line.strip()]
    out = [[]]
    for token in tokens:
        if token and set(token) <= set(";&|()\n"):
            out.append([])
        else:
            out[-1].append(token)
    return [s for s in out if s]


def strip_wrappers(tokens):
    i = 0
    while i < len(tokens) and (tokens[i] in WRAPPERS or re.match(r"\w+=", tokens[i])):
        i += 1
    return tokens[i:]


def short_flag(args, letter):
    return any(re.match(r"-[A-Za-z]+\Z", a) and letter in a for a in args)


def is_dirty(cwd, untracked=False):
    mode = "normal" if untracked else "no"
    done = subprocess.run(["git", "status", "--porcelain", f"--untracked-files={mode}"],
                          cwd=cwd, capture_output=True, text=True)
    return done.returncode == 0 and bool(done.stdout.strip())


def check_push(args):
    if "--no-verify" in args:
        return "--no-verify skips the gate on main. Run the push without it and fix what fails."
    if "--mirror" in args or short_flag(args, "f") or any(a.startswith("--force") for a in args) \
            or any(a.startswith("+") for a in args):
        return "Force-push can erase the other agent's commits. Fetch, merge the remote branch, push normally."
    names = {a.split("/")[-1] for a in args if not a.startswith("-")}
    if ("--delete" in args or short_flag(args, "d")) and names & MAIN:
        return "Deleting main on the remote is not allowed."
    if any(a.startswith(":") and a.split("/")[-1].lstrip(":") in MAIN for a in args):
        return "Deleting main on the remote is not allowed."
    return None


def check_git(tokens, cwd):
    i = 1
    while i < len(tokens) and tokens[i].startswith("-"):
        if tokens[i] == "-C" and i + 1 < len(tokens):
            cwd = os.path.join(cwd, os.path.expanduser(tokens[i + 1]))
        i += 2 if tokens[i] in GIT_VALUE_FLAGS else 1
    if i >= len(tokens) or not os.path.isdir(cwd):
        return None
    sub, args = tokens[i], tokens[i + 1:]
    stash_hint = "Uncommitted work would be lost and may belong to another agent. Commit it or run `git stash -u` first."

    if sub == "push":
        return check_push(args)
    if sub == "commit" and "--no-verify" in args:
        return "Commit without --no-verify and fix what the hook reports."
    if sub == "reset" and "--hard" in args and is_dirty(cwd):
        return stash_hint
    if sub == "clean" and (short_flag(args, "f") or "--force" in args) \
            and not (short_flag(args, "n") or "--dry-run" in args) and is_dirty(cwd, untracked=True):
        return stash_hint
    if sub in ("checkout", "switch") and (short_flag(args, "f") or "--force" in args
                                           or "--discard-changes" in args) and is_dirty(cwd):
        return stash_hint
    if sub in ("checkout", "restore") and set(args) & BROAD_PATHS and is_dirty(cwd) \
            and not (sub == "restore" and "--staged" in args and "--worktree" not in args):
        return stash_hint + " To undo your own edits, name the specific files."
    if sub == "branch" and (short_flag(args, "D") or ({"-d", "--delete"} & set(args) and "--force" in args)):
        return "-D deletes unmerged commits. Use `git branch -d`; if it refuses, the work is not merged yet."
    if sub == "stash" and args[:1] == ["clear"]:
        return "`git stash clear` deletes every agent's stashes. Drop only the one you created."
    return None


def check_rm(args, cwd, project):
    if not (short_flag(args, "r") or short_flag(args, "R") or "--recursive" in args):
        return None
    protected = {os.path.realpath(p) for p in (project, os.path.expanduser("~"))}
    for raw in (a for a in args if not a.startswith("-")):
        text = raw.replace("${HOME}", "~").replace("$HOME", "~")
        text = text[:-2] if text.endswith("/*") and len(text) > 2 else text
        target = os.path.realpath(os.path.join(cwd, "/" if raw == "/*" else os.path.expanduser(text)))
        if raw == "*":
            target = os.path.realpath(cwd)
        if os.path.basename(target) == ".git" or any(
                p == target or p.startswith(target.rstrip("/") + "/") for p in protected):
            return f"`rm -r {raw}` would delete the project, its history, or the home folder. Name specific subfolders."
    return None


def check(command, cwd, project, depth=0):
    for tokens in segments(command):
        tokens = strip_wrappers(tokens)
        if not tokens:
            continue
        program, reason = os.path.basename(tokens[0]), None
        if program == "cd" and len(tokens) > 1:
            cwd = os.path.join(cwd, os.path.expanduser(tokens[1]))
        elif program == "git":
            reason = check_git(tokens, cwd)
        elif program == "rm":
            reason = check_rm(tokens[1:], cwd, project)
        elif program in ("sh", "bash", "zsh") and depth < 3:
            for flag, script in zip(tokens[1:], tokens[2:]):
                if re.match(r"-[a-z]*c\Z", flag):
                    reason = check(script, cwd, project, depth + 1)
                    break
        if reason:
            return reason
    return None


def main():
    event = json.load(sys.stdin)
    cwd = event.get("cwd") or os.getcwd()
    project = os.environ.get("CLAUDE_PROJECT_DIR") or cwd
    reason = check(event.get("tool_input", {}).get("command", ""), cwd, project)
    if reason:
        print(f"Blocked by guard_git: {reason}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
