---
description: End-of-session review — uncommitted work, plan checkbox sync, loose ends
argument-hint: ""
allowed-tools: Bash(git status:*), Bash(git diff:*), Read, Edit, Glob
---
# Wrap Up

Close the session cleanly.

1. Run `!git status --short` and `!git diff --stat` to see what changed.
2. For each plan in `docs/plans/` touched this session, tick the `- [ ]` boxes now done.
3. List loose ends: TODO/FIXME added this session, failing checks, unfinished plan steps.
4. Propose a one-line Conventional Commits message. Do NOT commit automatically — wait for confirmation.

Output:
- **Changed** — files touched.
- **Plan status** — steps checked off.
- **Loose ends** — what's still open.
- **Commit?** — the proposed message, awaiting the user's go-ahead.
