# Stack adapter — scheduled headless Claude (`claude -p`)

Run Claude non-interactively on a schedule (cron, systemd timer, or GitHub Actions).

## The command
```
claude -p "<task>" \
  --permission-mode plan \           # dry-run; drop once verified
  --allowedTools "Read" "Grep" "Bash(npm test*)" \
  --output-format json \             # machine-readable for downstream parsing
  --max-turns 8
```
- Auth: `ANTHROPIC_API_KEY` in the environment.
- **Headless gotcha**: with no TTY, a permission rule of `ask` effectively **blocks** (nobody
  can confirm). So grant exactly what's needed via `--allowedTools` — don't rely on `ask`.
- Keep `--max-turns` low to bound cost/runaway.

## cron (Linux)
```
# every day 09:00 — log output, never touch prod (block-prod hook + deny rules enforce it)
0 9 * * *  cd /path/to/repo && ANTHROPIC_API_KEY=... claude -p "daily digest" \
  --allowedTools "Read" "Grep" --output-format json >> runs/daily.log 2>&1
```

## systemd timer
A `*.service` running the command above + a `*.timer` with `OnCalendar=`. Prefer this over cron
for logging (`journalctl`) and dependency ordering.

## Agent SDK (heavier option)
For long-running/stateful agents, the **Claude Agent SDK** (`@anthropic-ai/claude-agent-sdk`
for TS, `claude-agent-sdk` for Python — verify the current package/version in the docs) exposes
a programmatic `query()`. Use it when `claude -p` one-shots aren't enough; keep the same
least-privilege + idempotency rules.

## Idempotency
Schedules overlap and retry. Make each run safe to repeat: check-then-act, dedupe by a natural
key, and write a record to `runs/` so a re-run can detect prior work.
