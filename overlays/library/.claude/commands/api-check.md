---
description: Check a change for public-API breaking changes and the required semver bump
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# API check

Assess the public-API impact of the current change (diff vs `$ARGUMENTS`, default `main`).

Dispatch the **api-reviewer** subagent (Agent tool / `@agent-api-reviewer`) on the diff. Then
relay its result:
- **Required bump**: major / minor / patch + the reason.
- **Public changes** table (symbol, kind, file:line).
- **Changelog lines** to paste via `/changelog`.

This is analysis only — don't bump or release here (use `/release`).
