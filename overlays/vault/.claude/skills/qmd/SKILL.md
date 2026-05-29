---
name: qmd
description: "Search the vault using QMD semantic search. Use PROACTIVELY before reading files. Preference order: (1) MCP tools — mcp__qmd__query, mcp__qmd__get, mcp__qmd__multi_get, mcp__qmd__status — if they appear in your tool menu, use them first; (2) CLI `qmd --index <name> ...` as fallback; (3) Grep/Glob only when QMD is not installed. Trigger proactively for past decisions, projects, references, patterns, or any vault content — and after creating/editing notes to check for duplicates and related content."
---

# QMD — Vault Semantic Search

Before reading vault files directly, search with QMD first. It returns ranked snippets
without burning context on full file reads. Tested with `@tobilu/qmd` 2.5.1.

## Tool surfaces — preference order
Pick the highest available surface and stop. All three read the same SQLite store
(scoped by `qmd_index` in `vault-manifest.json`), so results match; the choice is about
ergonomics and context cost.

1. **MCP tools (preferred when registered)** — `mcp__qmd__query`, `mcp__qmd__get`,
   `mcp__qmd__multi_get`, `mcp__qmd__status`. If they appear in your tool menu, the server
   is live and pre-scoped to this vault. Call them directly — no `--index` needed.
2. **CLI fallback** — `qmd --index <name> query|search|vsearch|get|multi-get`. Use when the
   MCP server isn't registered or for one-off shell checks. Always pass `--index <name>`.
3. **Grep / Glob / Read** — last resort, only when QMD isn't installed. Burns context on
   full reads and doesn't rank by relevance.

## Named index
This vault declares `qmd_index` in `vault-manifest.json`. The MCP server, the CLI, and the
refresh hook all read that field, so every surface points at the same store. Read it before
running CLI commands:

```bash
INDEX=$(node -e 'const m=JSON.parse(require("fs").readFileSync("vault-manifest.json","utf8")); if(!m.qmd_index){process.stderr.write("qmd_index not set\n");process.exit(1)} process.stdout.write(m.qmd_index)') || exit 1
qmd --index "$INDEX" query "..."
```

## Commands
MCP call first, CLI equivalent second.

### Search (pick one per query)
- **Hybrid (best)** — `mcp__qmd__query` with `searches=[{type:"lex",query:"..."},{type:"vec",query:"..."}]` and an `intent`. CLI: `qmd --index <name> query "..." --json -n 10`.
- **Keyword (BM25)** — `mcp__qmd__query` with `searches=[{type:"lex",query:"..."}]`. CLI: `qmd --index <name> search "..." --json -n 10`. For exact terms, names, dates.
- **Semantic** — `mcp__qmd__query` with `searches=[{type:"vec",query:"..."}]`. CLI: `qmd --index <name> vsearch "..." --json -n 5`. For exploratory queries.

### Retrieve
- **By path** — `mcp__qmd__get` (`path`). CLI: `qmd --index <name> get "path/to/file.md"`.
- **By docid** — `mcp__qmd__get` (`#abc123`). CLI: `qmd --index <name> get "#docid"`.
- **Batch by glob** — `mcp__qmd__multi_get` (`pattern`). CLI: `qmd --index <name> multi-get "resources/*.md" --json -l 40`.

### Index management (CLI only)
- `qmd --index <name> update` — re-index after changes (fast, incremental). The PostToolUse
  refresh hook runs this automatically (debounced); manual runs are rarely needed.
- `qmd --index <name> embed` — regenerate vector embeddings (slower). Run after bulk changes.

## Bootstrap (fresh clone)
The store lives outside the repo (`~/.cache/qmd/<index>.sqlite`), so a fresh clone starts
empty. Run once:

```bash
node .claude/scripts/qmd-bootstrap.mjs
```

It reads `qmd_index` from the manifest, registers the collection, runs `update`, then
`embed` (first run downloads the embedding model). Idempotent — safe to re-run.

## When to search
- A past decision, project, or reference is mentioned → `mcp__qmd__query` (hybrid).
- "What did we decide about X" → `mcp__qmd__query` (hybrid, with `intent`).
- A specific name/term → `mcp__qmd__query` with `searches=[{type:"lex",query:"<term>"}]`.
- Before creating a note → `mcp__qmd__query` (vec) to check for existing content.
- After creating a note → `mcp__qmd__query` (vec, the title) to find notes that should link to it.

## After bulk changes
Run `qmd --index <name> update && qmd --index <name> embed`. The refresh hook keeps BM25
fresh automatically, but run `embed` explicitly after sessions that create many notes.
