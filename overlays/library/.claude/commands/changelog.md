---
description: Add an entry to the CHANGELOG's [Unreleased] section (Keep a Changelog format)
argument-hint: "<what changed>"
allowed-tools: Read, Edit, Bash(git diff:*), Bash(git log:*)
---
# Changelog

Add `$ARGUMENTS` (or, if empty, infer from the staged/recent diff) to `CHANGELOG.md` under
`## [Unreleased]`.

1. Read `CHANGELOG.md`. If there's no `[Unreleased]` section, create one at the top.
2. Classify the entry into the right group: **Added / Changed / Deprecated / Removed / Fixed /
   Security** (Keep a Changelog). Create the subgroup if missing.
3. Append a concise, user-facing bullet (what changed for a consumer, not the implementation).
4. For anything breaking, phrase it clearly and note it implies a major bump.

Output the updated `[Unreleased]` section.
