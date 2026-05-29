---
description: Review the current change with the code-reviewer and security-auditor subagents
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# Review

Get an independent review of the current change (diff vs `$ARGUMENTS`, default `main`).

1. Dispatch the **code-reviewer** subagent on the change (use the Agent tool / `@agent-code-reviewer`).
2. Dispatch the **security-auditor** subagent on the same change.
   Run them in parallel — they don't depend on each other.
3. Consolidate both reports into one view, de-duplicating overlapping findings.

Output:
- **Overall verdict**: `CLEAN` only if both subagents return clean; otherwise `CHANGES REQUESTED`.
- **Blockers**, **should-fix**, **nits** — merged from both, each with `file:line` and a fix.
- A one-line summary the user can drop into the PR.

Do not fix anything here — this is review only.
