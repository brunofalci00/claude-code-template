---
description: Session kickoff — recent git activity, open plans, and what to pick up next
argument-hint: "[optional focus area]"
allowed-tools: Bash(git log:*), Bash(git status:*), Bash(git diff:*), Read, Glob
---
# Standup

Orient the session with a short, factual brief. Do NOT start work — this is read-only.

1. Run `!git log --since="2 days ago" --oneline --no-merges` for recent commits.
2. Run `!git status --short` for uncommitted work.
3. Read `docs/plans/` and report which plans have unfinished `- [ ]` steps.
4. If `$ARGUMENTS` is given, treat it as the focus area and filter the report to it.

Output exactly three terse sections:
- **Done recently** — 2–4 bullets from commits.
- **In progress** — uncommitted files + unfinished plans.
- **Suggested next** — the single most logical next step, one line of why.
