# Repo map

> Loaded on demand from CLAUDE.md via `@docs/repo-map.md`. Keep it a map, not a manual.

This repository is the **base layer** of a reusable Claude Code infrastructure template.

```
.
├── CLAUDE.md            # kernel operating manual (short, evergreen)
├── .claude/
│   ├── settings.json    # permissions (deny->ask->allow) + hook wiring
│   ├── hooks/           # deterministic Node hooks (block-dangerous, path-allowlist, format)
│   ├── commands/        # slash commands (standup, wrap-up)
│   ├── skills/          # project skills (none in base — see README)
│   └── agents/          # custom subagents (none in base — see README)
├── docs/
│   ├── adr/             # architecture decision records
│   ├── plans/           # implementation plans
│   └── repo-map.md      # this file
└── tests/hooks/run.sh   # hook test runner
```

When you adopt this template in a real project, replace the placeholders in `CLAUDE.md`
and rewrite this file to map *your* actual source tree.
