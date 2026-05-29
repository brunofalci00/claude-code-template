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

### Search
- Use semantic search **proactively before reading files** if available
  (`mcp__qmd__query` / `qmd query`), falling back to Grep/Glob otherwise.
