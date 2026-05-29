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
  BM25 index fresh automatically; run `/reindex` (or `qmd --index <name> embed`) after bulk
  note creation.

### Session start
A SessionStart hook injects a context block (North Star, brain topics, active projects,
inbox count, recent changes) and triggers a `qmd update`. You usually don't need to read
those files manually at the start of a session.

### Commands & subagents
- `/standup`, `/wrap-up` (base), `/recall <topic>`, `/vault-audit`.
- `/dump <text>` — freeform capture routed into PARA notes.
- `/intake` — process `inbox/` into PARA notes.
- `/weekly` — cross-session synthesis vs the North Star.
- `/reindex` — rebuild the QMD index (update + embed).
- Subagents (`.claude/agents/`): `context-loader` (topic briefing) and `vault-librarian`
  (health-check report). `/vault-audit` may delegate to `vault-librarian`.

### Obsidian skills (install separately)
Install the **kepano/obsidian-skills** for Obsidian-flavored authoring — `obsidian-markdown`
(wikilinks/callouts/properties), `obsidian-cli`, `obsidian-bases`, `json-canvas`, `defuddle`.
Clone `https://github.com/kepano/obsidian-skills` and copy its `skills/*` into `.claude/skills/`
(or use the repo's marketplace/npx method). They are not vendored here to stay current with
upstream.
