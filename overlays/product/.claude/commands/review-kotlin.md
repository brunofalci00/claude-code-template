---
description: Review Kotlin/Android changes with the kotlin-reviewer subagent + the vendored Kotlin skills
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# Review (Kotlin / Android)

Independent review of the current Kotlin change (diff vs `$ARGUMENTS`, default `main`).

1. Dispatch the **kotlin-reviewer** subagent (Agent tool / `@agent-kotlin-reviewer`) on the changed `.kt`/`.kts` files. It runs from the global layer (`~/.claude/agents/`).
2. Cross-check against the vendored Kotlin skills where relevant: `kotlin-coroutines-flows` (structured concurrency, `CancellationException`, `StateFlow`), `kotlin-patterns` (idioms/null-safety), `android-clean-architecture` (module boundaries), `kotlin-testing` (Kotest/MockK). Rules reference: `~/.claude/rules/ecc/kotlin/*`.
3. If the change is security-sensitive (exported components, WebView, crypto/keystore), also dispatch **security-auditor**.

Output:
- **Verdict**: `CLEAN` only if the reviewer(s) return clean; otherwise `CHANGES REQUESTED`.
- **Blockers**, **should-fix**, **nits** — each with `file:line` and a fix.
- A one-line summary for the PR.

Review only — do not fix here.
