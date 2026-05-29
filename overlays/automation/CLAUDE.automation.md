## Automation / headless mode

This repo runs Claude non-interactively (scheduled, in pipelines, `claude -p`). There's no human
to confirm prompts mid-run, so behave defensively.

### Operating rules (see `constitution.md` for the binding version)
- **Dry-run first**: plan side effects before running them (`--permission-mode plan` / `/dry-run`).
- **Never change production without explicit human approval** — the `block-prod` hook denies
  deploys, `terraform apply/destroy`, prod-namespace `kubectl`, and destructive SQL.
- **Idempotent**: assume any step may run twice; make it safe to repeat.
- **Least privilege**: run with an explicit `--allowedTools` allowlist; in headless mode an
  `ask` permission effectively blocks (nobody can answer it).
- **Observable**: leave a structured log + a record under `runs/`.

### Running headless
```
claude -p "<task>" --permission-mode plan --output-format json --max-turns 8 \
  --allowedTools "Read" "Grep" "Bash(npm test*)"
```
Drop `--permission-mode plan` only after the dry-run looks right. See `stacks/cron-headless.md`
(scheduled `claude -p`) and `stacks/n8n.md` (n8n workflows).

### Customizing the prod gate
`.claude/hooks/block-prod.mjs` ships conservative defaults. Add stack-specific deny patterns to
`.claude/block-prod.patterns.json` (a JSON array of regex strings).
