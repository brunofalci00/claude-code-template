# Global layer (CCT) — cross-repo capabilities

<!-- Loaded in EVERY repo. Keep tiny: token cost is per-session, everywhere. Pointers only, never copies. -->

- **Excerpt-first.** Search before reading whole files — QMD for docs, `ripgrep`/Grep + an `Explore` subagent for code. Delegate broad scans to subagents; keep their conclusion, not the file dumps.
- **Reviewers on demand** (`~/.claude/agents/`). Dispatch the language reviewer for the code you touched (swift / kotlin / typescript / …) instead of reviewing inline.
- **Context budget**: `~/.claude/context-budget.json`. Prefer one targeted test/search over whole-suite/whole-file reads. See the `context-router` skill.
- Project-specific rules live in each repo's own `.claude/` overlay — this file never duplicates them.
