# claude-code-template

A reusable Claude Code infrastructure template. **Base layer first**, with archetype
overlays layered on top (product app · knowledge vault · automation/agents · library).

## Quick start (npx)
```bash
npx create-claude-code-template ./my-project --overlay vault
# overlays: vault · product · automation · library
# interactive (prompts for dir/overlay/name): npm create claude-code-template@latest
```
Scaffolds the base layer + the chosen overlay, fills `<PROJECT_NAME>`, and prints next steps.
No clone needed. (From a clone, the equivalent is `node apply-overlay.mjs <dir> <overlay> --write`.)

- **Prerequisites / install per overlay:** see [`SETUP.md`](./SETUP.md).
- **Applying to an existing repo (merge, don't clobber):** see [`docs/ADOPTING.md`](./docs/ADOPTING.md).
- **Dev container:** see [`.devcontainer/`](./.devcontainer/) (optional reproducible env) and [`docs/adr/0002-distribution-strategy.md`](./docs/adr/0002-distribution-strategy.md) for the distribution rationale.

## What's in the base layer
- **`CLAUDE.md`** — a short, evergreen kernel operating manual (pointers, not copies).
- **`.claude/settings.json`** — layered permissions (`deny` → `ask` → `allow`; deny always wins).
- **`.claude/hooks/`** — deterministic Node hooks:
  - `block-dangerous.mjs` (PreToolUse/Bash) — blocks `rm -rf /`, fork bombs, force-push to
    main/master, `curl | sh`.
  - `path-allowlist.mjs` (PreToolUse/Edit|Write) — blocks writes to `.env`, `secrets/`, keys, `.git/`.
  - `format.mjs` (PostToolUse) — best-effort formatter, never blocks.
- **`.claude/commands/`** — `standup`, `wrap-up`.
- **`docs/`** — `adr/`, `plans/`, `repo-map.md`.
- **`tests/hooks/run.sh`** — proves the hooks behave.

## Requirements
- **Node ≥ 18** (hooks are ESM `.mjs`; no `jq` needed).
- **Git**; optionally **GitHub CLI (`gh`)**.

## Use it in a new project
- **Base only:** copy this repo's contents into your project (or clone and re-init git),
  fill the `<PLACEHOLDERS>` in `CLAUDE.md`, rewrite `docs/repo-map.md`, and run
  `bash tests/hooks/run.sh`.
- **Base + an overlay:** `node apply-overlay.mjs <target-dir> vault --write` copies the base,
  layers the overlay, merges `settings.json`, and appends the overlay's CLAUDE section
  (dry-run by default; `--write` applies). See `overlays/vault/README.md`.

## Overlays
- **B — knowledge vault** (`overlays/vault/`) — *complete*: PARA scaffold, frontmatter/wikilink
  validator, **QMD semantic search** (MCP wrapper + bootstrap + debounced refresh + `qmd` skill),
  a **SessionStart** context hook, subagents (`context-loader`, `vault-librarian`), and commands
  (`recall`, `vault-audit`, `dump`, `intake`, `weekly`, `reindex`). Requires `@tobilu/qmd`;
  Obsidian-flavored authoring via kepano/obsidian-skills (installed separately).
- **A — product app** (`overlays/product/`): spec-kit (referenced), `code-reviewer`/`security-auditor`
  subagents, a deterministic pre-commit **secret gate**, `commit`/`pr`/`review`/`explain-error`
  commands, a Claude PR-review CI action, and `stacks/` adapters (Android, iOS/Swift).
- **C — automation/agents** (`overlays/automation/`): headless-safe constraints, a `block-prod`
  gate (configurable), an `orchestrator` subagent, `dry-run`/`run-pipeline` commands, a
  `constitution.md`, a least-privilege scheduled-agent CI, and `stacks/` adapters (n8n, cron-headless).
- **D — library/package** (`overlays/library/`): semver discipline, a pre-publish gate (version +
  CHANGELOG), an `api-reviewer` subagent, `release`/`changelog`/`api-check` commands, a Keep a
  Changelog starter, and `stacks/` adapters (npm, Python).

## Tests
- `bash tests/hooks/run.sh` — base hooks.
- `bash overlays/vault/tests/hooks/run-vault.sh` — vault note validator (PARA profile).
- `bash overlays/vault/tests/hooks/run-vault-domain.sh` — validator driven by a domain manifest.
- `bash overlays/vault/tests/hooks/run-session-start.sh` — SessionStart context hook.
- `bash overlays/vault/tests/hooks/run-session-start-domain.sh` — SessionStart on a non-PARA vault.
- `node --test overlays/vault/tests/qmd.test.mjs` — QMD helpers.
- `node --test overlays/product/tests/product.test.mjs` — pre-commit secret scanner.
- `node --test overlays/automation/tests/automation.test.mjs` — production-danger detector.
- `node --test overlays/library/tests/library.test.mjs` — publish-readiness analysis.
- `node --test tests/cli.test.mjs` — installer arg parsing + placeholder filling.

CI (`.github/workflows/test.yml`) runs all of these on every push.

## Version note
Claude Code's harness changes fast. Hook event names, permission syntax, and model names
are **version-specific** — re-check the changelog before relying on them.
