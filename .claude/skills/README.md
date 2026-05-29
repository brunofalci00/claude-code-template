# Skills

Project skills live here, one folder per skill: `.claude/skills/<name>/SKILL.md`.

This base layer ships NO skills on purpose — skills are domain-specific and belong to
overlays or to your project. To add them:

- **Marketplace:** `/plugin marketplace add anthropics/skills`, then `/plugin install <name>`.
- **Author your own:** use the `skill-creator` skill (from the Anthropic marketplace) — it
  scaffolds a well-formed `SKILL.md`.

Rules of thumb:
- A skill's `description` (YAML frontmatter) is its router — front-load the use case and
  trigger keywords.
- Keep `SKILL.md` under ~500 lines; push long references into sibling `*.md` files loaded
  on demand.
- Prefer scripts for deterministic work over asking the model to reimplement it each time.
- "If you find yourself typing the same prompt repeatedly, make it a skill."
