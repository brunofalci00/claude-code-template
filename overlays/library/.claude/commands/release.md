---
description: Guided release — verify, bump semver, update CHANGELOG, tag (publish only on confirmation)
argument-hint: "[major|minor|patch]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git tag:*), Read, Edit
---
# Release

Drive a clean release. Never publish automatically — stop before the publish step.

1. **Verify clean state**: `!git status --short` (must be clean) and that tests pass (run the
   project's test command from `CLAUDE.md`/`stacks/`).
2. **Decide the bump**: use `$ARGUMENTS` if given; otherwise run `/api-check` first and let the
   required bump drive it (breaking → major, additive → minor, else patch).
3. **Bump the version** in the version file (`package.json` or `pyproject.toml`).
4. **Update `CHANGELOG.md`**: move the `[Unreleased]` items under a new `## [<version>] - <YYYY-MM-DD>`
   section; leave a fresh empty `[Unreleased]`.
5. **Commit + tag**: propose `chore(release): v<version>` and `git tag v<version>` — show the
   commands for the user to run/approve.
6. **Publish**: remind the user of the publish command from `stacks/` (the pre-publish hook will
   re-check readiness). Do NOT run it yourself.

Output the chosen bump (with reason), the changelog diff, and the exact commit/tag/publish
commands awaiting confirmation.
