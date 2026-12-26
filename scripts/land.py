#!/usr/bin/env python3
"""Land the current topic branch on main, then retire the branch. Python 3.9+.

Run from the topic checkout with everything committed. Safe to re-run after any stop.
Fetch and merge main -> full gate -> advance main -> move this checkout off the
branch -> delete the branch. Never rewrites history; keeps this folder in place
because the running agent session lives in it.
"""
import os
import subprocess
import sys

MAX_ATTEMPTS = 3  # another agent may land while the gate runs


def run(*args, cwd=None):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True)


def git(*args, cwd=None):
    done = run("git", *args, cwd=cwd)
    return done.stdout.strip() if done.returncode == 0 else None


def stop(message, done=None):
    detail = f"\n{(done.stdout + done.stderr).strip()}" if done else ""
    sys.exit(f"land: stopped; {message}{detail}")


def is_ancestor(older, newer):
    return git("merge-base", "--is-ancestor", older, newer) is not None


def checkout_of(branch):
    """Path of the worktree that has the branch checked out, or None."""
    path = None
    for line in (git("worktree", "list", "--porcelain") or "").splitlines():
        if line.startswith("worktree "):
            path = line[len("worktree "):]
        elif line == f"branch refs/heads/{branch}":
            return path
    return None


def fetch_main(main):
    done = run("git", "fetch", "origin", f"+refs/heads/{main}:refs/remotes/origin/{main}")
    if done.returncode != 0:
        stop("could not fetch main from origin", done)


def merge_and_check(target):
    if not is_ancestor(target, "HEAD"):
        merged = run("git", "merge", "--no-edit", target)
        if merged.returncode != 0:
            stop(f"merge with {target} needs attention. Resolve by keeping both intents, commit, run land.py again.",
                 merged)
    gate = subprocess.run([sys.executable, "scripts/verify.py", "--if-changed"], stdin=subprocess.DEVNULL)
    if gate.returncode not in (0, 3):
        stop("the full gate failed; main is unchanged. Fix, commit, run land.py again.")
    if git("status", "--porcelain"):
        stop("the gate changed or created files. Commit or ignore them, then run land.py again.")


def advance_remote(main):
    """Push to origin's main. False when another agent landed first."""
    pushed = run("git", "push", "origin", f"HEAD:refs/heads/{main}")
    fetch_main(main)
    if is_ancestor("HEAD", f"origin/{main}"):
        return True
    if is_ancestor(f"origin/{main}", "HEAD"):
        stop("push to main was refused", pushed)
    return False


def advance_local(main, required):
    """Fast-forward local main to HEAD. With a remote this is a courtesy; without one it is the landing."""
    holder = checkout_of(main)
    if not holder:
        done = run("git", "fetch", ".", f"HEAD:refs/heads/{main}")
    elif git("status", "--porcelain", cwd=holder):
        if required:
            stop(f"{holder} has main checked out with uncommitted changes. They may belong to another agent; "
                 "ask the operator who owns them.")
        print(f"note: local {main} not advanced; {holder} has uncommitted changes")
        return
    else:
        done = run("git", "merge", "--ff-only", git("rev-parse", "HEAD"), cwd=holder)
    if done.returncode != 0:
        if required:
            stop(f"local {main} could not fast-forward; run land.py again", done)
        print(f"note: local {main} not advanced; it has commits that are not on origin")


def retire(topic, main, target, remote):
    tip = git("rev-parse", "HEAD")
    if not is_ancestor(tip, target):
        stop(f"{topic} is not contained in {target}; branch kept")
    linked = git("rev-parse", "--git-dir") != git("rev-parse", "--git-common-dir")
    local_main_current = git("rev-parse", f"refs/heads/{main}") == tip
    if linked or not local_main_current or run("git", "switch", main).returncode != 0:
        done = run("git", "switch", "--detach", tip)
        if done.returncode != 0:
            stop("could not leave the topic branch; main is updated", done)
    # -D is safe: containment in main was proven above, while -d compares against a possibly stale upstream.
    run("git", "branch", "-D", topic)
    if remote and git("ls-remote", "--heads", "origin", f"refs/heads/{topic}"):
        remote_tip = git("ls-remote", "origin", f"refs/heads/{topic}").split()[0]
        if is_ancestor(remote_tip, tip):
            run("git", "push", "origin", "--delete", topic)
        else:
            print(f"note: origin/{topic} has commits not in {main}; remote branch kept")
    print(f"land: done; {topic} is on {main} at {tip[:9]}. Next task: git switch -c <agent>/<topic>")


def main():
    root = git("rev-parse", "--show-toplevel")
    if not root:
        stop("not a git repository")
    os.chdir(root)
    topic = git("symbolic-ref", "--short", "HEAD")
    main_name = "main" if git("rev-parse", "--verify", "refs/heads/main") or \
        git("rev-parse", "--verify", "refs/remotes/origin/main") else "master"
    if not topic or topic == main_name:
        stop("switch to a topic branch first: git switch -c <agent>/<topic>")
    if git("status", "--porcelain"):
        stop("commit your changes first")

    remote = "origin" in (git("remote") or "").split()
    target = f"origin/{main_name}" if remote else main_name
    for _ in range(MAX_ATTEMPTS):
        if remote:
            fetch_main(main_name)
        merge_and_check(target)
        if not remote:
            advance_local(main_name, required=True)
            break
        if advance_remote(main_name):
            advance_local(main_name, required=False)
            break
    else:
        stop("main kept moving; another agent is landing. Run land.py again shortly.")
    retire(topic, main_name, target, remote)


if __name__ == "__main__":
    main()
