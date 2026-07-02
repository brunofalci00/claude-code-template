---
description: Review React/Next.js/frontend changes with the react-reviewer subagent + performance/patterns skills
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# Review (Frontend / React / Next.js)

Independent review of the current frontend change (diff vs `$ARGUMENTS`, default `main`).

1. Dispatch the **react-reviewer** subagent (Agent tool / `@agent-react-reviewer`) on changed `.tsx`/`.jsx`/`.ts` files. For non-React TypeScript, the global `typescript-reviewer` also applies.
2. Cross-check the vendored skills: `react-performance` (waterfalls, bundle size, re-render, server-side) and `react-patterns` (hooks discipline, server/client boundaries, Suspense). Rules reference: `~/.claude/rules/ecc/{react,typescript,web}/*`.
3. If the change is security-sensitive (auth, user input, SSR data), also dispatch **security-auditor**.

Output:
- **Verdict**: `CLEAN` / `CHANGES REQUESTED`.
- **Blockers**, **should-fix**, **nits** — each with `file:line` and a fix (flag perf regressions from `react-performance` explicitly).
- A one-line PR summary.

Review only — do not fix here.
