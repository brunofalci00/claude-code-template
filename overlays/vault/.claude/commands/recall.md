---
description: Pull relevant context from the vault for a topic before working on it
argument-hint: "<topic or question>"
allowed-tools: Read, Glob, Grep
---
# Recall

Find what the vault already knows about `$ARGUMENTS`, then summarize.

1. If semantic search is available (`mcp__qmd__query` tool or `qmd query` CLI), use it for
   `$ARGUMENTS` first.
2. Otherwise fall back to Grep across `projects/ areas/ resources/ brain/`.
3. Read the top 3–5 hits.

Output: a short briefing — what's known, which notes hold it (as `[[wikilinks]]`), and any
open questions. Do not start new work; this is orientation.
