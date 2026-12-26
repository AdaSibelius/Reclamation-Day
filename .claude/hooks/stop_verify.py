#!/usr/bin/env python3
"""Stop: run the fast gate tier when content changed since the last pass.

First failure goes back to Claude. A second failure in the same turn ends the
turn with a warning to the operator, so a stuck gate cannot burn quota.
The full tier runs before anything reaches main (land.py, pre-push).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

MAX_FEEDBACK_CHARS = 6000


def emit(**fields):
    print(json.dumps(fields))
    return 0


def main():
    event = json.load(sys.stdin)
    cwd = event.get("cwd") or os.getcwd()
    if not os.path.isdir(cwd):
        return 0
    top = subprocess.run(["git", "rev-parse", "--show-toplevel"], cwd=cwd, capture_output=True, text=True)
    root = top.stdout.strip()
    if top.returncode != 0 or not Path(root, "scripts/verify.py").is_file():
        return 0
    if any(t.get("type") == "subagent" for t in event.get("background_tasks") or []):
        return 0  # paused for a critic, not finished

    gate = subprocess.run([sys.executable, "scripts/verify.py", "--fast", "--if-changed"], cwd=root, text=True,
                          errors="replace", stdin=subprocess.DEVNULL,
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if gate.returncode == 3:
        return emit(systemMessage="Gate not fully configured: this project has unfinished setup. "
                                  "Ask Claude to run `python3 scripts/verify.py` and finish the todo list.")
    if gate.returncode == 0:
        slow = [line for line in gate.stdout.splitlines() if line.startswith("slow ")]
        return emit(systemMessage="End-of-turn checks are over their time budget. Ask Claude to move the slowest "
                                  "check to the full tier. " + slow[0]) if slow else 0
    if event.get("stop_hook_active"):
        return emit(systemMessage="Fast checks still fail after one repair attempt. "
                                  "This work is not finished; ask Claude for the escalation report.")
    return emit(decision="block",
                reason="Fast gate failed. Fix the cause once. If it fails again, stop and report using the "
                       "loop-breaker format in AGENTS.md section 5.\n" + gate.stdout[-MAX_FEEDBACK_CHARS:])


if __name__ == "__main__":
    sys.exit(main())
