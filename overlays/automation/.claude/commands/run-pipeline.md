---
description: Run a named pipeline/automation, with a dry-run preview and a confirmation gate
argument-hint: "<pipeline name> [args]"
allowed-tools: Read, Grep, Glob, Bash
---
# Run pipeline

Execute the pipeline `$ARGUMENTS`. Be safe and observable.

1. **Locate** the pipeline definition (e.g. under `pipelines/`, an n8n workflow, or a script).
   If you can't identify it unambiguously, ask.
2. **Dry-run first**: describe exactly what it will do and which side effects/external systems
   it touches. Anything production-facing → stop and ask for explicit confirmation.
3. **Run** only the non-production steps, or the full run after the user confirms. Stream a
   structured log (step, status, duration).
4. **Record** the outcome to `runs/<pipeline>-<timestamp>.md` (create `runs/` if absent) so the
   run is auditable, and report a summary + the artifact path.

Never bypass the `block-prod` hook. If a step is denied, surface the command for a human to run.
