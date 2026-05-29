#!/usr/bin/env bash
# Integration test for the SessionStart hook. Builds a throwaway vault, runs the
# hook against it (with the QMD reindex disabled), and checks the injected context.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HOOK="$ROOT/.claude/hooks/vault-session-start.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
pass=0; fail=0

mkdir -p "$TMP/brain" "$TMP/projects" "$TMP/inbox"
printf -- '---\ntitle: North Star\ndate: 2026-05-29\ntags: [brain]\n---\n# North Star\nShip the thing.\n' > "$TMP/brain/North Star.md"
printf -- '---\ntitle: Patterns\ndate: 2026-05-29\ntags: [brain]\n---\n# Patterns\n' > "$TMP/brain/Patterns.md"
printf -- '---\ntitle: Alpha\ndate: 2026-05-29\ntags: [projects]\n---\n# Alpha\n' > "$TMP/projects/Alpha.md"
printf 'raw capture\n' > "$TMP/inbox/note.md"
printf '{ "qmd_index": "testfixture" }' > "$TMP/vault-manifest.json"

out=$(CLAUDE_PROJECT_DIR="$TMP" VAULT_SESSION_SKIP_REINDEX=1 node "$HOOK")
code=$?

check() { # <needle> <label>
  if printf '%s' "$out" | grep -qF "$1"; then echo "ok  : $2"; pass=$((pass+1));
  else echo "FAIL: missing '$1' ($2)"; fail=$((fail+1)); fi
}

[ "$code" -eq 0 ] && { echo "ok  : exit 0"; pass=$((pass+1)); } || { echo "FAIL: exit $code"; fail=$((fail+1)); }
check "## Session Context"     "header present"
check "Ship the thing."        "North Star excerpt"
check "[[Patterns]]"           "brain topic as wikilink"
check "Alpha"                  "active project listed"
check "inbox"                  "inbox count mentioned"

echo "---"; echo "PASS=$pass FAIL=$fail"
[ "$fail" -eq 0 ]
