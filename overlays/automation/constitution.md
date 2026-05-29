# Automation constitution

Non-negotiable rules for autonomous/headless work in this repo. Treat as binding; changing a
rule means editing this file in a reviewed commit.

## 1. Dry-run first
Every task with side effects is planned before it runs (`claude -p ... --permission-mode plan`
or `/dry-run`). No "just do it" against anything that writes, deploys, or calls an external system.

## 2. No production changes without human approval
Deploys, infra changes (terraform apply/destroy), destructive DB ops, and prod-namespace
mutations are denied in automation (see `.claude/hooks/block-prod.mjs`). They require an
explicit human in the loop.

## 3. Idempotency
Assume every step may run more than once (retries, overlapping schedules). Operations must be
safe to repeat — check-then-act, upserts, natural keys. Never assume "runs exactly once".

## 4. Least privilege
The runtime gets the minimum tools and credentials it needs (`--allowedTools`, read-only
tokens, scoped service accounts). The isolated environment is the security boundary — not the
model's good behavior.

## 5. Observability
Every run leaves an audit trail: a structured log (step, status, duration) and a record under
`runs/`. A run you can't inspect afterward didn't happen safely.

## 6. Fail safe, fail loud
On error, stop and surface it — don't paper over partial failure or retry blindly. Prefer a
visible halt over silent, repeated damage.
