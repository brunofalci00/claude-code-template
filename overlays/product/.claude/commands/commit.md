---
description: Stage-aware commit helper — checks the diff, proposes a Conventional Commit, waits for your OK
argument-hint: "[optional scope/message hint]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git add:*), Read
---
# Commit

Prepare a clean commit. Do NOT run `git commit` yourself — propose and wait for confirmation.

1. `!git status --short` and `!git diff --cached` (and `!git diff` for unstaged) to see changes.
2. Sanity pass on the staged diff: leftover debug prints, commented-out code, stray TODOs, or
   anything that looks like a secret. Flag them — the pre-commit hook will block real secrets,
   but call them out now.
3. If nothing is staged, suggest what to stage (don't `git add -A` blindly).
4. Draft a **Conventional Commits** message (`type(scope): summary`) focused on the *why*.
   Use `$ARGUMENTS` as a hint if given.

Output: the staged file list, any flags from step 2, and the proposed commit command for the
user to run/approve.
