---
description: Rebuild the QMD search index (BM25 + vector embeddings) for this vault
argument-hint: ""
allowed-tools: Bash(node:*), Bash(qmd:*), Read
---
# Reindex

Refresh the vault's QMD index explicitly. The PostToolUse hook keeps the BM25 index fresh
automatically, but vector `embed` is only run here and at bootstrap — run this after creating
many notes.

1. Read `qmd_index` from `vault-manifest.json`.
2. Run `qmd --index <name> update` (BM25), then `qmd --index <name> embed` (vectors).
   If `qmd` isn't on PATH, run via `node .claude/scripts/qmd-bootstrap.mjs` instead (idempotent).

Report what was reindexed and any errors. If `@tobilu/qmd` isn't installed, say so and point to
`npm install -g @tobilu/qmd`.
