---
description: Review Swift/iOS changes with the swift-reviewer subagent + the vendored Swift skills
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# Review (Swift / iOS)

Independent review of the current Swift change (diff vs `$ARGUMENTS`, default `main`).

1. Dispatch the **swift-reviewer** subagent (Agent tool / `@agent-swift-reviewer`) on the changed `.swift` files. It runs from the global layer (`~/.claude/agents/`).
2. Cross-check against the vendored Swift skills where relevant: `swift-concurrency-6-2` (data isolation / `@Sendable`), `swiftui-patterns` (`@Observable`/state), `swift-actor-persistence`, `swift-protocol-di-testing` (testability), `liquid-glass-design` (iOS 26 UI). Rules reference: `~/.claude/rules/ecc/swift/*`.
3. If the change is security-sensitive, also dispatch **security-auditor** (parallel — independent).

Output:
- **Verdict**: `CLEAN` only if the reviewer(s) return clean; otherwise `CHANGES REQUESTED`.
- **Blockers**, **should-fix**, **nits** — each with `file:line` and a fix.
- A one-line summary for the PR.

Review only — do not fix here.
