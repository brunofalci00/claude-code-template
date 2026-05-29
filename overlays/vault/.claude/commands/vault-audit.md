---
description: Hygiene sweep — orphan notes, missing frontmatter, broken-looking wikilinks
argument-hint: ""
allowed-tools: Read, Glob, Grep
---
# Vault Audit

Scan the vault and report hygiene issues. Do not fix anything yet — just report.

1. List notes whose frontmatter is missing a field from `vault-manifest.json`
   (`frontmatter_required.global`).
2. List notes longer than ~300 chars with no `[[wikilink]]` (likely orphans).
3. List `[[wikilinks]]` whose target basename has no matching `.md` file (possible breaks).

Output three short tables (Missing frontmatter / Orphans / Broken links) with the note path
in each row. End with a one-line suggested next action.
