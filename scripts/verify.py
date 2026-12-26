#!/usr/bin/env python3
"""Project gate. Configured only by scripts/gate.json. Python 3.9+, no dependencies.

  verify.py               full tier: static checks and every stage
  verify.py --fast        static checks and stages with "tier": "fast" (Stop hook)
  --if-changed            skip when this exact content already passed this tier or the full tier

Exit codes: 0 pass, 1 fail, 3 checks pass but the project is not fully configured.
Waive one line for one boundary: gate-allow: <boundary-id> <reason>
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "scripts" / "gate.json"
PLACEHOLDER = re.compile(r"\[[A-Z0-9]+(?:_[A-Z0-9]+)+\]")
PLACEHOLDER_DOCS = [
    "AGENTS.md", "ARCHITECTURE.md", "docs/STATE.md",
    "docs/ROADMAP.md", "docs/DESIGN_INTENT.md", ".claude/rules/*.md",
]
TAIL_LINES = 60
STAGE_TIMEOUT_S = {"fast": 90, "full": 540}


def git(*args, env=None):
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, env=env)
    return done.stdout.strip() if done.returncode == 0 else None


def content_id():
    """Hash of all non-ignored content; unchanged by committing."""
    with tempfile.TemporaryDirectory() as tmp:
        index = Path(tmp) / "index"
        current = ROOT / git("rev-parse", "--git-path", "index")
        if current.is_file():
            shutil.copy(current, index)
        env = {**os.environ, "GIT_INDEX_FILE": str(index)}
        return git("write-tree", env=env) if git("add", "-A", env=env) is not None else None


def stamp(tier):
    return ROOT / git("rev-parse", "--git-path", f"gate-pass-{tier}")


def already_passed(tier, content):
    return any(stamp(t).is_file() and stamp(t).read_text() == content for t in {tier, "full"})


def expand_braces(pattern):
    match = re.search(r"\{([^{}]*)\}", pattern)
    if not match:
        return [pattern]
    head, tail = pattern[:match.start()], pattern[match.end():]
    return [p for option in match.group(1).split(",") for p in expand_braces(head + option + tail)]


def glob_regex(pattern):
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("**/", i):
            out, i = out + "(?:.*/)?", i + 3
        elif pattern.startswith("**", i):
            out, i = out + ".*", i + 2
        elif pattern[i] == "*":
            out, i = out + "[^/]*", i + 1
        else:
            out, i = out + re.escape(pattern[i]), i + 1
    return re.compile(out + r"\Z")


def select(files, include, exclude=()):
    inc = [glob_regex(p) for g in include for p in expand_braces(g)]
    exc = [glob_regex(p) for g in exclude for p in expand_braces(g)]
    return [f for f in files
            if any(r.match(f) for r in inc) and not any(r.match(f) for r in exc)]


def project_files():
    listed = git("ls-files", "-z", "--cached", "--others", "--exclude-standard") or ""
    return sorted({f for f in listed.split("\0") if f and (ROOT / f).is_file()})


def read_lines(name):
    return (ROOT / name).read_text(encoding="utf-8", errors="replace").splitlines()


def check_limits(files, cfg, failures, warnings):
    for name in select(files, cfg["include"], cfg.get("exclude", [])):
        count = len(read_lines(name))
        if count > cfg["max"]:
            failures.append(f"file-limit {name}: {count} > {cfg['max']}; {cfg['why']}")
        elif count > cfg["warn"]:
            warnings.append(f"file-limit {name}: {count}, limit {cfg['max']}")


def check_boundaries(files, rules, failures):
    for rule in rules:
        if PLACEHOLDER.search(json.dumps(rule)):
            continue
        forbid = re.compile(rule["forbid"])
        waiver = re.compile(r"gate-allow:\s*" + re.escape(rule["id"]) + r"\s+\S+")
        for name in select(files, rule["files"], rule.get("exclude", [])):
            for number, line in enumerate(read_lines(name), 1):
                hit = forbid.search(line)
                if hit and not waiver.search(line):
                    failures.append(f"{rule['id']} {name}:{number}: `{hit.group(0)}`; {rule['why']}")


def check_doc_budgets(budgets, failures):
    for budget in budgets:
        total = sum(len(read_lines(f)) for f in budget["files"] if (ROOT / f).is_file())
        if total > budget["max"]:
            failures.append(f"doc-budget {'+'.join(budget['files'])}: {total} > {budget['max']} lines; "
                            "delete or move detail to a scoped rule or skill")


def run_stage(stage, tier):
    started = time.time()
    try:
        done = subprocess.run(stage["run"], shell=True, cwd=ROOT, text=True, errors="replace",
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                              stdin=subprocess.DEVNULL, timeout=stage.get("timeout", STAGE_TIMEOUT_S[tier]))
        code, output = done.returncode, done.stdout
    except subprocess.TimeoutExpired:
        code, output = 124, f"timed out in the {tier} tier"
    print(f"{'pass' if code == 0 else 'fail'} stage {stage['name']} ({time.time() - started:.1f}s)")
    if code == 0:
        return True
    lines = output.splitlines()
    if len(lines) > TAIL_LINES:
        print(f"... {len(lines) - TAIL_LINES} earlier lines cut; run `{stage['run']}` for all")
    print("\n".join(lines[-TAIL_LINES:]))
    return False


def unconfigured(config):
    gaps = []
    if not config["stages"]:
        gaps.append("scripts/gate.json: no stages (type check, tests, build)")
    left = sorted(set(PLACEHOLDER.findall(CONFIG.read_text(encoding="utf-8"))))
    if left:
        gaps.append(f"scripts/gate.json: {' '.join(left)}")
    for pattern in PLACEHOLDER_DOCS:
        for path in sorted(ROOT.glob(pattern)):
            left = sorted(set(PLACEHOLDER.findall(path.read_text(encoding="utf-8"))))
            if left:
                gaps.append(f"{path.relative_to(ROOT)}: {' '.join(left)}")
    return gaps


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fast", action="store_true")
    parser.add_argument("--if-changed", action="store_true")
    options = parser.parse_args()
    tier = "fast" if options.fast else "full"
    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    bad_tiers = [s["name"] for s in config["stages"] if s.get("tier") not in ("fast", "full")]
    if bad_tiers:
        print(f"fail gate.json: set \"tier\" to \"fast\" or \"full\" on {', '.join(bad_tiers)}\ngate: fail")
        return 1
    if git("rev-parse", "--git-dir") is None:
        sys.exit("gate: not a git repository; run `git init` first")
    content = content_id()
    if options.if_changed and content and already_passed(tier, content):
        print(f"gate: pass ({tier} tier, unchanged since last pass)")
        return 0
    files, failures, warnings = project_files(), [], []
    check_limits(files, config["file_limits"], failures, warnings)
    check_boundaries(files, config["boundaries"], failures)
    check_doc_budgets(config["doc_budgets"], failures)
    for line in warnings:
        print(f"warn {line}")
    for line in failures:
        print(f"fail {line}")
    ok = not failures
    started = time.time()
    for stage in config["stages"]:
        if tier == "fast" and stage["tier"] != "fast":
            continue
        if not run_stage(stage, tier):
            ok = False
            break
    if not ok:
        print(f"gate: fail ({tier} tier)")
        return 1
    elapsed, budget = time.time() - started, config["fast_budget_seconds"]
    if tier == "fast" and elapsed > budget:
        print(f"slow fast tier took {elapsed:.0f}s, budget {budget}s; set the slowest stage to \"tier\": \"full\"")
    gaps = unconfigured(config)
    if gaps:
        print("gate: static checks pass, project not fully configured")
        print("\n".join(f"todo {g}" for g in gaps))
        return 3
    if content and content == content_id():  # a stage that rewrote files was not testing this content
        stamp(tier).write_text(content)
    print(f"gate: pass ({tier} tier)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
