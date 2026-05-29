---
description: Weekly synthesis — cross-session review of vault activity vs the North Star
argument-hint: ""
allowed-tools: Bash(git log:*), Bash(git diff:*), Read, Glob, Grep
---
# Weekly

Synthesis across the past week. This is ANALYSIS, not verification — find patterns and surface
drift. Bridges daily `/standup` and never duplicates it.

## Gather (no user input)
1. `!git log --since="7 days ago" --oneline --no-merges` — vault changes.
2. List notes modified in the last 7 days.
3. Read `brain/North Star.md`.

## Analyze
- **North Star alignment**: which goals got attention? Which are silent (zero activity)?
  Any emerging theme not yet written down?
- **Patterns**: recurring topics across multiple notes/days.
- **Forward look**: blocked items, upcoming deadlines, suggested priorities for next week.

## Output
- **This week** — 3–5 bullets of what actually happened.
- **North Star check** — on track / drifted / silent.
- **Patterns** — cross-day themes.
- **Next week** — suggested priorities.

Transient by default — only save to `thinking/weekly-YYYY-MM-DD.md` if the user asks. Be honest
about drift and silent goals; if it was a light week, say so — don't pad.
