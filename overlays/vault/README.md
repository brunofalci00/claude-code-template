# Overlay B — Knowledge Vault

Layers a PARA-based knowledge vault on top of the base layer: folder scaffold, a
configurable frontmatter/wikilink validator, and vault-flavored commands.

## What it adds
- **`content/`** — PARA scaffold (`inbox/ projects/ areas/ resources/ archive/`) plus an
  agent-memory layer (`brain/`), a scratchpad (`thinking/`), and `templates/`.
- **`vault-manifest.json`** — declares the vault's required frontmatter fields and (later)
  the QMD index. The validator reads its conventions from here.
- **`.claude/hooks/validate-note.mjs`** — PostToolUse hook that *warns* (never blocks) when
  a note misses required frontmatter or has no `[[wikilink]]`.
- **`.claude/commands/`** — `recall`, `vault-audit`, plus `dump` (freeform capture → PARA),
  `intake` (process `inbox/`), `weekly` (synthesis), `reindex` (rebuild QMD index).
- **`.claude/hooks/vault-session-start.mjs`** — SessionStart hook injecting context
  (North Star, brain topics, active projects, inbox count, recent git) + a `qmd update`.
- **`.claude/agents/`** — `context-loader` (topic briefing) and `vault-librarian` (health check).
- **`CLAUDE.vault.md`** — a vault section to append to the project's `CLAUDE.md`.
- **QMD semantic search** — `.mcp.json` + `.claude/scripts/qmd-mcp.mjs` (MCP wrapper),
  `qmd-bootstrap.mjs` (one-time index build), and a debounced PostToolUse `qmd-refresh.mjs`
  that keeps the BM25 index fresh. Plus the `qmd` skill. Requires `@tobilu/qmd`
  (`npm install -g @tobilu/qmd`). Tested with qmd 2.5.1.

## How to apply it to a project

### Automated (recommended)
From the template root: `node apply-overlay.mjs <target-dir> vault --write`. This copies the
base layer + this overlay, merges the settings fragment, and appends the CLAUDE section.
Then:
1. Set a real, unique `qmd_index` in the target's `vault-manifest.json`.
2. `npm install -g @tobilu/qmd` (if not installed) and run
   `node .claude/scripts/qmd-bootstrap.mjs` in the target to build the index.
3. (Optional) Install **kepano/obsidian-skills** for Obsidian-flavored authoring: clone
   `https://github.com/kepano/obsidian-skills` and copy its `skills/*` into `.claude/skills/`.
4. Run `bash tests/hooks/run-vault.sh`, `bash tests/hooks/run-session-start.sh`, and
   `node --test tests/qmd.test.mjs` to confirm.

### Manual
Copy `content/*` to the vault root; copy `.claude/*` into the project's `.claude/`; copy
`vault-manifest.json` and `.mcp.json` to the root; merge `settings.fragment.json` into
`.claude/settings.json`; append `CLAUDE.vault.md` to `CLAUDE.md`. Then do steps 1–3 above.

## Complete
This overlay is feature-complete: PARA scaffold, note validator, QMD semantic search
(MCP + bootstrap + auto-refresh + skill), SessionStart context, subagents, and capture
commands. The only thing installed separately is the kepano Obsidian-skills (step 3 above).
