# Overlay C — Automation / agents

Layers headless-safe automation on top of the base layer, for repos that run Claude
non-interactively (scheduled, in pipelines, `claude -p`, long-running agents). Deny-by-default
for production; idempotency and observability are first-class.

## What it adds
- **`.claude/hooks/block-prod.mjs`** — PreToolUse gate that denies production/destructive
  commands (terraform apply/destroy, prod-namespace kubectl, deploy to prod, destructive SQL).
  Configurable via `.claude/block-prod.patterns.json` (array of regex strings).
- **`constitution.md`** — binding rules: dry-run first, no prod without approval, idempotency,
  least privilege, observability, fail-safe.
- **`.claude/agents/orchestrator.md`** — fan-out subagent for independent pipelines (artifact pattern).
- **`.claude/commands/`** — `dry-run` (plan without changes), `run-pipeline` (preview → confirm → record).
- **`settings.fragment.json`** — wires block-prod + static `deny` rules for prod ops.
- **`stacks/`** — `cron-headless.md` (scheduled `claude -p` / systemd / Agent SDK) and `n8n.md`
  (n8n MCP: validate before activate).
- **`.github/workflows/scheduled-agent.yml`** — least-privilege cron agent (`anthropics/claude-code-action@v1`).
- **`mcp.example.json`** — n8n + read-only Postgres templates.

## How to apply it to a project
### Automated
`node apply-overlay.mjs <target-dir> automation --write`, then:
1. Fill `<placeholders>` in `CLAUDE.md`; review `constitution.md` and tune `block-prod` patterns
   in `.claude/block-prod.patterns.json` for your stack.
2. Add `ANTHROPIC_API_KEY` (and any scoped tokens) as repo/CI secrets.
3. (Optional) `cp mcp.example.json .mcp.json` and set env vars.
4. `node --test tests/automation.test.mjs` to confirm the prod gate works.

### Manual
Copy `.claude/*`, `.github/*`, `stacks/`, `constitution.md`, `mcp.example.json`, `tests/`;
merge `settings.fragment.json` into `.claude/settings.json`; append `CLAUDE.automation.md` to `CLAUDE.md`.

## Headless safety note
With no TTY, an `ask` permission effectively blocks — grant exactly what's needed via
`--allowedTools`. The isolated runtime environment is the real security boundary; the hook and
deny rules are backstops, not a substitute for least-privilege credentials.
