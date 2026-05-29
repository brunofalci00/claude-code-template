## Knowledge layer (vault)

This project is a knowledge vault. Structure (PARA + agent memory):
- `inbox/` — unprocessed captures (skip validation).
- `projects/` — active, goal-bound work (each has an end state). See `projects/Index.md`.
- `areas/` — ongoing responsibilities. See `areas/Index.md`.
- `resources/` — reference material. See `resources/Index.md`.
- `archive/` — inactive items.
- `brain/` — the agent's operating knowledge: `North Star.md`, `Decisions.md`,
  `Patterns.md`, `Gotchas.md`.
- `thinking/` — scratchpad for drafts (skip validation; promote then delete).
- `templates/` — note templates.

### Conventions
- Every note (outside `inbox/ templates/ thinking/`) needs YAML frontmatter with the fields
  listed in `vault-manifest.json` (`frontmatter_required.global`) and at least one
  `[[wikilink]]`. A PostToolUse hook warns when these are missing.
- Prefer `[[wikilinks]]` over markdown links.
- Durable decisions go in `brain/Decisions.md` (or `docs/adr/`).

### Search (QMD semantic search)
- Use semantic search **proactively before reading files**: prefer the `mcp__qmd__*` tools,
  then `qmd --index <name> query`, then Grep/Glob. See the `qmd` skill for details.
- The vault's index name is `qmd_index` in `vault-manifest.json`.
- Fresh clone: run `node .claude/scripts/qmd-bootstrap.mjs` once to build the index
  (requires `@tobilu/qmd`: `npm install -g @tobilu/qmd`). A PostToolUse hook keeps the
  BM25 index fresh automatically; run `qmd --index <name> embed` after bulk note creation.
