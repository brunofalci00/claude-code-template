---
description: Diagnose an error/stack trace and propose a fix
argument-hint: "<paste the error / stack trace>"
allowed-tools: Read, Grep, Glob, Bash(git log:*)
---
# Explain error

Diagnose the error below and propose the smallest correct fix.

Error / stack trace:
$ARGUMENTS

1. Identify the failing location from the trace; read that file and its immediate callers.
2. Form the most likely root cause (state it plainly) and note 1–2 alternatives if ambiguous.
3. Check recent changes near the failure (`git log -5 -- <file>`) in case a recent edit caused it.

Output:
- **Root cause**: one paragraph.
- **Fix**: the specific change (file:line + the edit), smallest that resolves it.
- **Verify**: the exact command to confirm it's fixed.

Don't apply the fix unless the user asks — explain first.
