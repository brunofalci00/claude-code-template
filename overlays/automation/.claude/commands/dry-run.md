---
description: Plan an automation task headlessly without making any changes (read-only dry-run)
argument-hint: "<task description>"
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*)
---
# Dry run

Plan how you would accomplish `$ARGUMENTS` **without changing anything**. This mirrors the
headless pattern `claude -p "<task>" --permission-mode plan`.

1. State the goal and the exact steps you would take, in order.
2. For each step that has side effects (writes, network, deploys, DB), mark it `[SIDE EFFECT]`
   and show the precise command — but do NOT run it.
3. Call out anything that touches production (it would be denied by the `block-prod` hook).
4. List assumptions and what could go wrong (idempotency, partial failure, retries).

Output a numbered plan + a short "ready to run?" checklist. Do not execute side effects.
