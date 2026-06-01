## Product app workflow

This is a code project. Work spec-driven, review before merge, keep commits clean.

### Spec-driven development (spec-kit)
Use [spec-kit](https://github.com/github/spec-kit) for non-trivial features. Install once and
init in this repo:
```
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init . --integration claude    # scaffolds .specify/ + /speckit.* commands (or add --integration-options="--skills" to install spec-kit as agent skills instead of slash commands)
```
Flow: `/speckit.constitution` → `/speckit.specify` → `/speckit.clarify` → `/speckit.plan` →
`/speckit.tasks` → `/speckit.analyze` → `/speckit.implement`. The `constitution.md` (in
`.specify/memory/`) holds non-negotiable rules (stack, test-first, conventions) — treat it as
the architectural DNA. For 3+ file changes, schema, auth, or payments: spec/plan first.

### Stack adapter
Set the real commands for this project in `CLAUDE.md` (the kernel `<test cmd>` / `<build cmd>` /
`<typecheck>` placeholders) and reflect the same in `.claude/settings.json` `permissions.allow`.
Concrete examples live in `stacks/`:
- `stacks/android.md` — Gradle / ktlint / JUnit.
- `stacks/ios-swift.md` — xcodebuild / SwiftPM / SwiftLint.

### Review & commit flow
- `/review` — dispatches the `code-reviewer` and `security-auditor` subagents on the diff.
- `/commit` — sanity-checks the staged diff and proposes a Conventional Commit (never auto-commits).
- `/pr` — drafts a PR description from the branch diff.
- `/explain-error` — diagnoses a pasted error and proposes the smallest fix.
- A **PreToolUse pre-commit hook** blocks commits whose staged diff looks like it contains
  secrets. Deeper review is the job of `/review` and CI, not the hook.

### CI
`.github/workflows/claude-review.yml` runs `anthropics/claude-code-action` on PRs. It needs an
`ANTHROPIC_API_KEY` repo secret. Per-stack build/test CI is your own workflow (see `stacks/`).

### Monorepo
Keep the root `CLAUDE.md` short; add a `CLAUDE.md` per package/module (loaded on demand when
Claude reads files there). Start sessions from the package directory you're working in.
