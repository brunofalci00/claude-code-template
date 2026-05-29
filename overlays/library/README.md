# Overlay D — Library / package

Layers semver + changelog + release discipline on top of the base layer, for repos that publish
a package consumers depend on. Language-agnostic, with concrete `stacks/` adapters (npm, Python).

## What it adds
- **`.claude/hooks/pre-publish-check.mjs`** — PreToolUse gate that blocks `npm publish` /
  `twine upload` / `poetry publish` unless the version is bumped past the latest git tag and the
  CHANGELOG has the entry. Deterministic.
- **`.claude/agents/api-reviewer.md`** — reviews a diff for public-API breaking changes and the
  required semver bump.
- **`.claude/commands/`** — `release` (verify → bump → changelog → tag), `changelog` (add an
  Unreleased entry), `api-check` (dispatch api-reviewer).
- **`CLAUDE.library.md`** — semver rules, public-API contract, release flow, examples-must-run.
- **`CHANGELOG.md`** — Keep a Changelog starter.
- **`settings.fragment.json`** — wires the pre-publish hook + test/build allowlist + publish ask.
- **`stacks/`** — `npm.md` and `python.md`: version file, test/build/lint, publish command,
  public surface, runnable examples.

## How to apply it to a project
### Automated
`node apply-overlay.mjs <target-dir> library --write`, then:
1. Fill the `<placeholders>` in `CLAUDE.md` with your stack's commands (see `stacks/`).
2. Set the initial version in `package.json` / `pyproject.toml` and start a `[Unreleased]` entry.
3. `node --test tests/library.test.mjs` to confirm the pre-publish analysis works.

### Manual
Copy `.claude/*`, `stacks/`, `CHANGELOG.md`, `tests/` into the project; merge
`settings.fragment.json` into `.claude/settings.json`; append `CLAUDE.library.md` to `CLAUDE.md`.

## Note
The pre-publish hook is deterministic (version + changelog). Breaking-change judgement is the
`/api-check` command + api-reviewer subagent — run it before `/release`.
