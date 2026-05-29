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
- **`.claude/commands/`** — `recall` (context search), `vault-audit` (hygiene sweep).
- **`CLAUDE.vault.md`** — a vault section to append to the project's `CLAUDE.md`.

## How to apply it to a project
From a project that already has the base layer:
1. Copy `overlays/vault/content/*` into the vault root.
2. Copy `overlays/vault/.claude/hooks/validate-note.mjs` and `.claude/commands/*` into the
   project's `.claude/`.
3. Copy `overlays/vault/vault-manifest.json` to the vault root and edit
   `frontmatter_required.global` to your conventions.
4. Merge `overlays/vault/settings.fragment.json` into the project's `.claude/settings.json`
   (add the PostToolUse entry).
5. Append `CLAUDE.vault.md` to your `CLAUDE.md`.
6. Run `bash overlays/vault/tests/hooks/run-vault.sh` to confirm the validator works.

## Not included here (separate plans)
- **QMD semantic search** (`.mcp.json` + QMD MCP wrapper + bootstrap) — Phase 2.
- **SessionStart context injection**, obsidian-skills install, subagents — Phase 3.
