# claude-code-template

A reusable Claude Code infrastructure template. **Base layer first**, with archetype
overlays layered on top (product app · knowledge vault · automation/agents).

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
1. Copy this repo's contents into your project (or clone and re-init git).
2. Fill the `<PLACEHOLDERS>` in `CLAUDE.md` and rewrite `docs/repo-map.md` for your tree.
3. Run `bash tests/hooks/run.sh` to confirm the hooks work in your environment.

## Overlays (coming as separate layers)
- **A — product app:** spec-kit chain, code-review/security subagents, commit gate, CI.
- **B — knowledge vault:** `overlays/vault/` — PARA scaffold, frontmatter/wikilink validator,
  `recall`/`vault-audit` commands. (QMD + session hooks + subagents are Phase 2/3.)
- **C — automation/agents:** headless constraints, orchestrator subagent, idempotency rules.

## Version note
Claude Code's harness changes fast. Hook event names, permission syntax, and model names
are **version-specific** — re-check the changelog before relying on them.
