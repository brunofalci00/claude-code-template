---
description: Review database / Supabase / Postgres schema & query changes with the database-reviewer subagent
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
# Review (Database / Supabase / Postgres)

Independent review of the current schema/query change (diff vs `$ARGUMENTS`, default `main`).

1. Dispatch the **database-reviewer** subagent (Agent tool / `@agent-database-reviewer`) on changed migrations, SQL, and schema files.
2. Focus areas: schema design, indexes, **RLS (row-level security)** correctness, N+1 queries, and migration safety (reversible, no long locks on large tables).
3. If a read-only **Supabase MCP** is configured (`mcp.example.json`), inspect the live schema to confirm the change matches expectations.

Output:
- **Verdict**: `CLEAN` / `CHANGES REQUESTED`.
- **Blockers** (data loss, missing RLS, breaking migration), **should-fix**, **nits** — each with `file:line` and a fix.
- A one-line PR summary.

Review only — do not fix here.
