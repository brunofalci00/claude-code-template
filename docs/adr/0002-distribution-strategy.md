# 2. Distribution strategy: npx scaffold primary, plugin packaging deferred

## Status
Accepted (2026-06-01)

## Context
The template ships today via `npx create-claude-code-template` (which runs the base
scaffold and `apply-overlay.mjs`) plus a plain `git clone`. Meanwhile Claude Code has a
first-class **plugin + marketplace** system, which raises a fair question: should the
template be repackaged and distributed as a plugin?

The key facts that shape the answer:

- A Claude Code **plugin** is a *runtime* artifact. It is installed via
  `/plugin install name@marketplace`, cached under `~/.claude`, and activated per-project
  or globally. Its manifest is `.claude-plugin/plugin.json`, with components at the plugin
  root (`commands/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `skills/`); hook commands
  reference plugin files via `${CLAUDE_PLUGIN_ROOT}`. A marketplace is a
  `.claude-plugin/marketplace.json`, and one repo can be both a marketplace and contain
  plugins.
  (See https://code.claude.com/docs/en/plugins-reference and
  https://code.claude.com/docs/en/plugin-marketplaces.)

- **Plugins do not scaffold files into the user's repo.** This template's whole reason for
  being a scaffold is that it *writes files*: the vault `content/` PARA folders and seed
  notes, `CLAUDE.<overlay>.md` appended to the user's `CLAUDE.md`, the `stacks/` docs, and
  `vault-manifest.json`. None of that can be delivered by a plugin — it requires the
  `npx`/`apply-overlay.mjs` scaffold.
  (See https://code.claude.com/docs/en/plugins — "plugins vs standalone configuration".)

- The template's *runtime* assets (≈18 slash commands, 8 subagents, 10 hooks, 1 skill, and
  2 MCP configs, spread across the base layer and the four overlays) **could** become
  plugins. But converting them forks the hook logic: today the hooks live in each overlay's
  `settings.fragment.json` as `node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/X.mjs"`; as a
  plugin they would instead need `hooks/hooks.json` wired to `${CLAUDE_PLUGIN_ROOT}`. That
  is two sources of truth and a doubled test/maintenance surface.

## Decision
The `npx create-claude-code-template` scaffold (plus clone) **remains the primary
distribution channel**. Full plugin packaging is **deferred — not rejected**. A reference
devcontainer is being added now under a separate task (see `.devcontainer/`); this ADR
records the distribution stance, the devcontainer records the reproducible-environment one.

## Design captured (for if/when we revisit)
So a future plugin effort starts from a known quantity rather than a blank page:

- Add a `.claude-plugin/marketplace.json` at the repo root and ship **one plugin per
  overlay** (plus the base), each carrying only the *runtime* assets — commands, agents,
  skills, MCP configs.
- Rewrite the hooks for those plugins as `hooks/hooks.json` referencing
  `${CLAUDE_PLUGIN_ROOT}` (instead of the current `settings.fragment.json` +
  `${CLAUDE_PROJECT_DIR}` wiring).
- The scaffold parts — PARA `content/`, `CLAUDE.<overlay>.md`, `stacks/`,
  `vault-manifest.json` — **stay in `npx`**, because plugins cannot create files.
- Net result: a plugin and the `npx` scaffold would **coexist** (plugin = runtime assets,
  npx = files), not replace each other.

## Consequences
- **Positive:** `npx` stays simple; there is a single source of truth for the hooks; and we
  take on zero new maintenance now. The plugin path is documented above and ready to execute
  when there's a reason to.
- **Negative (the cost of the deferred path):** converting forks the hook logic into two
  models, and because plugins can't scaffold files we would then maintain **both** systems
  forever — the plugin runtime *and* the npx scaffold. That ongoing maintenance cost is
  precisely *why* the work is deferred rather than done now. It is a tradeoff, not an
  impossibility.
- **Revisit trigger:** a decision to distribute the template publicly / for broader
  adoption, where one-command install discoverability would outweigh the dual-maintenance
  cost.
- **Version caveat:** the plugin manifest schema and the devcontainer Feature version are
  version-specific. Re-verify the linked docs (and the current `.devcontainer/` Feature
  pins) before acting on this design.
