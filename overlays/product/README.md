# Overlay A — Product app

Layers a spec-driven + review + commit-gate workflow on top of the base layer, for repos where
you write, test, and ship code. Language-agnostic, with concrete `stacks/` adapters.

## What it adds
- **`.claude/hooks/pre-commit-check.mjs`** — PreToolUse gate that blocks a `git commit` whose
  staged diff looks like it contains secrets (AWS/GitHub/Slack tokens, private keys, hardcoded
  secret literals). Deterministic and fast.
- **`.claude/agents/`** — `code-reviewer` and `security-auditor` subagents.
- **`.claude/commands/`** — `commit`, `pr`, `review` (dispatches both subagents), `explain-error`.
- **`CLAUDE.product.md`** — spec-driven workflow, review/commit flow, monorepo note, stack adapter.
- **`stacks/`** — `android.md` (Gradle/ktlint/JUnit) and `ios-swift.md` (xcodebuild/SwiftPM/SwiftLint):
  concrete commands, secrets to ignore, debug markers, CI snippets.
- **`settings.fragment.json`** — wires the pre-commit hook + allows common test/build runners.
- **`.github/workflows/claude-review.yml`** — Claude PR review via `anthropics/claude-code-action`.
- **`mcp.example.json`** — GitHub + Sentry MCP server templates (copy to `.mcp.json`, edit).

## External tools (referenced, not vendored)
- **spec-kit** for the spec→plan→tasks flow:
  `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git` then
  `specify init . --integration claude`.

## How to apply it to a project
### Automated
`node apply-overlay.mjs <target-dir> product --write`, then:
1. Fill the `<placeholders>` in `CLAUDE.md` with your stack's commands (see `stacks/`).
2. Add an `ANTHROPIC_API_KEY` secret to the GitHub repo (for `claude-review.yml`).
3. (Optional) `cp mcp.example.json .mcp.json` and set tokens.
4. (Optional) `specify init . --integration claude` for the spec-kit flow.
5. `node --test tests/product.test.mjs` to confirm the secret scanner works.

### Manual
Copy `.claude/*`, `.github/*`, `stacks/`, `mcp.example.json`, and `tests/` into the project;
merge `settings.fragment.json` into `.claude/settings.json`; append `CLAUDE.product.md` to `CLAUDE.md`.

## Note
The pre-commit hook only blocks **secrets** (high-signal, low false-positive). Style, bugs, and
debug leftovers are the job of `/review` and the CI action — not a blocking hook.
