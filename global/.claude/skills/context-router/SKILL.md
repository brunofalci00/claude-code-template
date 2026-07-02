---
name: context-router
description: Route work to the cheapest correct context path — search before reading, delegate broad scans to subagents, and pick the right reviewer/skill. Use when a task could balloon context (large repos, multi-file reads, broad "where/how is X" questions) or when unsure which agent or skill fits.
---

# Context Router (token / context engineering)

Keep the main thread's context small and high-signal. Before reading files or answering a broad question, pick the cheapest path that is still correct.

## Decision order (cheapest first)
1. **Know the exact file/symbol?** Read only that slice (offset/limit) — never the whole file "to be safe".
2. **Docs / markdown / vault question?** Use QMD semantic search (`mcp__qmd__*` → `qmd query` → Grep) and read only the returned excerpts.
3. **Code question ("where/how is X")?** Use `Grep`/`Glob` for the hits; if it spans many files or naming conventions, dispatch an **`Explore` subagent** and keep only its conclusion — not the file dumps.
4. **Broad / independent sub-tasks?** Fan out subagents in parallel (see `parallel-execution-optimizer`); collect pointers, not raw output (artifact pattern → `runs/`).

## Routing to specialists (this is how the system "talks to itself")
- Reviewing code you changed → dispatch the language reviewer agent (`swift-reviewer`, `kotlin-reviewer`, `typescript-reviewer`, …) rather than reviewing inline.
- Deep stack patterns live in the repo's overlay skills (`swiftui-patterns`, `react-performance`, `android-clean-architecture`, …) — consult the skill, don't re-derive.
- LLM/pipeline cost work → `cost-aware-llm-pipeline`. Long session filling up → `strategic-compact`.

## Budget awareness
- Respect `context-budget.json` (per-agent `maxTurns`, session soft/hard warn).
- Prefer one targeted test over the whole suite; one excerpt over a whole file; a subagent's summary over its transcript.

## Anti-patterns
- Reading a whole large file when you need 20 lines.
- Pulling many files into the main thread instead of delegating to an `Explore` subagent.
- Re-deriving a pattern that an existing skill already documents.
