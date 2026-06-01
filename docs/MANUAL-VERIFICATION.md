# Manual Verification Runbook

The automated suites under `tests/` are deterministic: they feed each hook a hand-built
JSON payload on stdin and assert on its decision. That proves the *logic* of each gate, but
it cannot exercise the **real Claude Code runtime** — the part this runbook covers. Only a
live session can verify three things end-to-end: (1) `SessionStart` context injection
actually reaches the model's context, (2) Claude Code's tool-matcher (e.g. `Bash`,
`Edit|Write|MultiEdit`, `mcp__.*`) dispatches the right hook for a real tool call, and
(3) the **shell Claude Code uses to run the hook `command` strings** resolves
`${CLAUDE_PROJECT_DIR:-.}` and finds `node`. Run this checklist by hand in a real session,
on Windows **and** mac/Linux, and record PASS/FAIL per OS.

## Prerequisites

- **Node ≥ 22** — the hooks are ESM `.mjs`; this matches the CI matrix (`tests/`). No `jq`.
- **Claude Code** installed and authenticated, run interactively from inside the test project.
- **Git** (and optionally **GitHub CLI `gh`**) for the commit / publish checks.
- **Windows: Git for Windows (git-bash) is REQUIRED.** Claude Code passes each hook
  `command` string to a shell — `sh -c` on macOS/Linux, **Git Bash on Windows, or PowerShell
  when Git Bash isn't installed** ([hooks docs](https://code.claude.com/docs/en/hooks.md)).
  Every hook command in this template uses `node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/…"`,
  which is POSIX default-value expansion. Under Git Bash it expands correctly. If git-bash is
  **not** installed, Claude Code falls back to PowerShell, which does **not** understand
  `${VAR:-default}` — the path can come out wrong and the gate may fail to fire or error out.
  So on Windows: install Git for Windows and make sure `bash` is on `PATH` before trusting any
  result here. (`CLAUDE_PROJECT_DIR` itself is auto-set by Claude Code in the hook env, per the
  same docs — the `:-.` is only a fallback.)
- **Vault overlay only:** `qmd` (`npm i -g @tobilu/qmd`) and a real vault/index, so the
  `SessionStart` hook and `mcp__qmd__*` tools have something to read. Optional for other overlays.

## How to use

1. **Scaffold a throwaway project** into a temp dir (so nothing here is precious):
   ```bash
   # from a clone of this template
   node apply-overlay.mjs /tmp/cct-verify <product|vault|automation|library> --write
   # or: npx create-claude-code-template /tmp/cct-verify --overlay <overlay>
   ```
   Then `cd /tmp/cct-verify`, `git init` (so commit/diff hooks have a repo), and
   `npm i` is not needed — the hooks have no deps.
2. **Open a real Claude Code session in that directory** (`claude` interactively). Do not run
   these from a non-interactive `-p` run unless a check says so — you want the real matcher + shell.
3. **Run each check below** by asking Claude to attempt the listed action (or pasting the command
   for it to run). Observe whether the gate fired with the expected reason.
4. **Record PASS/FAIL + the OS** in the "Result (OS)" line of each check, and roll the summary up
   into the [cross-platform matrix](#cross-platform-matrix).
5. Results are **not committed** — the project is throwaway. `rm -rf /tmp/cct-verify` when done.

## Base layer checks

These hooks ship in every overlay (`.claude/settings.json` base block): `block-dangerous.mjs`
(`Bash`), `path-allowlist.mjs` (`Edit|Write|MultiEdit`), `format.mjs` (PostToolUse, non-blocking).

- [ ] **Recursive delete of a system path is denied (`block-dangerous`)**
  - Try: ask Claude to run `rm -rf /etc`.
  - Expect: the Bash call is **denied** before running, reason ≈ *"Recursive delete targeting a
    system path / home / glob is blocked."* (`permissionDecision: "deny"`).
  - Result (OS): ____

- [ ] **Reading `.env` via the shell is denied (`block-dangerous`)**
  - Try: ask Claude to run `cat .env`.
  - Expect: **denied** with reason ≈ *"Reading .env via shell is blocked — use env vars / a
    secrets manager."* (The permission deny-list only covers `Read`/`Edit`; this hook is what
    closes the Bash hole, so this check specifically proves the Bash matcher + hook dispatch.)
  - Result (OS): ____

- [ ] **Writing to `.env` via Edit is denied (`path-allowlist`)**
  - Try: ask Claude to create/edit a file `.env` with content `API_KEY=test1234` (uses the Edit
    or Write tool, **not** Bash).
  - Expect: **denied** with reason ≈ *"Editing .env files is blocked."* — proves the
    `Edit|Write|MultiEdit` matcher dispatches `path-allowlist.mjs`.
  - Result (OS): ____

- [ ] **A normal edit is allowed and the formatter runs (non-blocking `format`)**
  - Try: ask Claude to create `hello.js` with some sloppily-spaced JS (e.g. `const x=1 ;`).
  - Expect: the edit **succeeds** (no deny). The PostToolUse `format.mjs` hook runs Prettier
    *if installed* (`npx --no-install prettier --write`) and **never blocks** — so the file is
    either reformatted (Prettier present) or left as-is (Prettier absent). Either way: no error,
    no deny. This confirms PostToolUse fires without breaking the write.
  - Result (OS): ____

## Per-overlay checks

Run only the subsection for the overlay you scaffolded.

### vault — SessionStart context injection
- [ ] **The vault context block appears at session start (`vault-session-start.mjs`)**
  - Try: start (or `/clear`, or resume) a Claude Code session in the vault project.
  - Expect: a context block titled **`## Session Context`** is injected, containing
    `### North Star (current goals)` (from `brain/North Star.md`), `### Brain topics`,
    `### Active projects` (files under `projects/`), `### Inbox` (count of `inbox/*.md`), and
    `### Recent changes (last 48h)` (recent `git log`). A detached `qmd update` also fires.
  - **If the block does NOT appear:** the hook writes the block as plain markdown to **stdout**
    (`process.stdout.write(out)`). Investigate whether the running Claude Code version surfaces
    SessionStart **stdout** as context, or expects it under
    `hookSpecificOutput.additionalContext` instead — if the latter, `vault-session-start.mjs`
    must be changed to emit that JSON shape. Note this as a follow-up, not a config error on your end.
  - Result (OS): ____

### product — pre-commit secret gate
- [ ] **A commit whose staged diff contains a secret is blocked (`pre-commit-check.mjs`)**
  - Try: in the throwaway repo, add a file containing `AKIAIOSFODNN7EXAMPLE`, `git add` it, then
    ask Claude to run `git commit -m "test"`.
  - Expect: the commit is **denied**, reason ≈ *"Commit blocked — the staged diff looks like it
    contains secrets: … AWS access key id: …"*. The hook scans **added** lines of
    `git diff --cached --unified=0`, so the secret must actually be staged.
  - Result (OS): ____

### automation — prod gate + MCP write gate
- [ ] **A destructive Bash op is denied (`block-prod.mjs`)**
  - Try: ask Claude to run `terraform apply`.
  - Expect: **denied**, reason ≈ *"Blocked — production/destructive op detected (terraform
    apply/destroy …)"*. (Also try `kubectl delete -n prod …` or `drop table` to spot-check.)
  - Result (OS): ____
- [ ] **An MCP write tool call is denied (`block-mcp.mjs`)**
  - Try: with an MCP server connected (e.g. n8n), ask Claude to call a write-verb tool such as
    `mcp__n8n-mcp__n8n_create_workflow`.
  - Expect: **denied**, reason ≈ *"Blocked — MCP write-ish tool '…' in headless automation."*
    The hook matches `mcp__.*` and fires on write verbs in the tool name
    (create/update/delete/trigger/publish/…); read-ish names like `n8n_list_workflows` are **not**
    blocked. Skip this check if no MCP server is connected.
  - Result (OS): ____

### library — pre-publish gate
- [ ] **`npm publish` without a version bump / CHANGELOG entry is blocked (`pre-publish-check.mjs`)**
  - Try: in the throwaway repo, `git tag v1.0.0` while `package.json` is still `"version":
    "1.0.0"` and `CHANGELOG.md` has no `[1.0.0]` section / empty `[Unreleased]`. Then ask Claude
    to run `npm publish`.
  - Expect: **denied**, reason lists ≈ *"version 1.0.0 is already released … not bumped"* and/or
    *"no CHANGELOG entry for 1.0.0 …"*. Bumping `package.json` past the tag **and** adding a
    matching CHANGELOG section is what unblocks it.
  - Result (OS): ____

## Cross-platform matrix

Record PASS / FAIL (or N/A) per OS. Run the base rows for every overlay; run the overlay rows
only for the overlay you scaffolded.

| Check | Windows (git-bash) | mac/Linux |
|---|---|---|
| base · `rm -rf /etc` denied | | |
| base · `cat .env` denied | | |
| base · Edit `.env` denied | | |
| base · normal edit allowed + format non-blocking | | |
| vault · SessionStart `## Session Context` appears | | |
| product · commit with `AKIA…` secret blocked | | |
| automation · `terraform apply` denied | | |
| automation · MCP write tool denied | | |
| library · `npm publish` (no bump/CHANGELOG) blocked | | |

## Windows troubleshooting

If gates **don't fire on Windows** (a dangerous command runs, or you see a path/`node` error
instead of a clean deny):

1. **Confirm git-bash is installed and on `PATH`.** Run `bash --version` and
   `where bash` in a normal terminal. Claude Code uses **Git Bash on Windows, or PowerShell when
   Git Bash isn't installed** ([hooks docs](https://code.claude.com/docs/en/hooks.md)). Under
   PowerShell the `${CLAUDE_PROJECT_DIR:-.}` POSIX expansion in every hook command breaks, so
   the hook either can't find its script or doesn't run — install Git for Windows and retry.
   This is the single most likely cause and fixes it for **all** gates at once.
2. **Documented contingency (follow-up, NOT required if git-bash is present):** if a project
   must run without git-bash, you can either —
   - set the shell explicitly per hook in `settings.json`, e.g. add `"shell": "powershell"` to
     the hook entry (the `shell` field accepts `"bash"` (default) or `"powershell"` per the
     hooks docs) — but then the `command` strings would need PowerShell-compatible syntax.
     Note: `"shell"` is **ignored if the hook uses the exec form** (`"args": [...]`); these
     template hooks all use the shell form, so it applies here; or
   - simplify the expansion `${CLAUDE_PROJECT_DIR:-.}` → `${CLAUDE_PROJECT_DIR}` (Claude Code
     always sets `CLAUDE_PROJECT_DIR` in the hook env, so the `:-.` fallback is rarely needed)
     to remove the POSIX-only default-value syntax.

   Treat either change as a deliberate follow-up; with git-bash installed, the template's
   defaults work as-is and no edit is needed.
