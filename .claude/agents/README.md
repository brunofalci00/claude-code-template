# Subagents

Custom subagents live here: `.claude/agents/<name>.md` (Markdown body + YAML frontmatter
defining `description`, `tools`, and optionally `model`).

Built-ins (Explore, Plan, general-purpose) cover most needs — only add a custom subagent
when you need: (a) a fresh isolated context window, (b) a strict tool restriction
(e.g. a read-only reviewer), or (c) parallel fan-out.

This base layer ships none. Overlays add archetype-specific agents (e.g. a code-reviewer
for product apps, a vault-librarian for knowledge bases).
