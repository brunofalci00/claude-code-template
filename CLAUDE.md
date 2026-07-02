# <PROJECT_NAME> — Operating manual for Claude Code

<!-- KERNEL: keep under ~150 lines. Test for every line: "would removing this make Claude err?" If not, cut it. -->
<!-- Pointers > copies. Never paste code that goes stale. Linters/formatters do code-style, not this file. -->

## What this is (WHAT)
- Purpose: <one line>
- Stack: <languages / frameworks / runtimes>
- Repo map: see @docs/repo-map.md   <!-- @import loaded on demand -->

## How to work here (HOW)
- Install: `<package-manager> install`
- Test (prefer a single test over the whole suite): `<test command>`
- Typecheck / build before finishing a series of edits: `<command>`
- Verify your work by: <how Claude confirms success — e.g. test output, a running command>

## Conventions (only the non-obvious, high-signal ones)
- <module system / key patterns>. Details: @docs/conventions.md
- Commits: Conventional Commits.

## Guardrails (IMPORTANT)
- NEVER commit secrets. NEVER edit `.env*` or files under `secrets/`.
- For changes touching 3+ files, schema/migrations, auth, or payments: use Plan Mode first.
- Destructive shell commands are blocked by a PreToolUse hook (see `.claude/hooks/`).

## Progressive disclosure (load more only when needed)
- Domain workflows live in skills (`.claude/skills/`), not in this file.
- Architectural decisions: `docs/adr/`.
- Plans for multi-step work: `docs/plans/`.
- Context engineering (token-lean): **search before reading** — QMD for docs, Grep for code; read slices, not whole files. Delegate broad scans to an `Explore` subagent (keep the conclusion, not the dump). See the `context-router` skill.

## Memory model
- This file is advisory (~80% adherence). Rules that MUST hold 100% live in
  `.claude/settings.json` (permissions) and `.claude/hooks/` (determinismo).
- Durable cross-session knowledge → `docs/adr/` (decisions) or your knowledge layer.
