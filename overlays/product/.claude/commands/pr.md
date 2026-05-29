---
description: Draft a pull request description from the branch diff
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Bash(gh:*), Read
---
# PR

Write a PR description for the current branch against `$ARGUMENTS` (default `main`).

1. `!git log <base>..HEAD --oneline` and `!git diff <base>...HEAD --stat` to see the full set
   of changes (ALL commits on the branch, not just the latest).
2. If a plan exists in `docs/plans/` matching this branch, read it for intent.

Output a ready-to-paste description:
- **Title**: Conventional Commits style, under 70 chars.
- **Summary**: 2–4 bullets on what changed and why.
- **Test plan**: how to verify (commands / steps).

If `gh` is available, offer to open the PR with `gh pr create` — but wait for confirmation;
do not open it automatically.
