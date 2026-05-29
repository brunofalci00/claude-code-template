#!/usr/bin/env bash
# Tests for the vault note validator. Builds a throwaway vault with a manifest and
# sample notes, then checks the hook's warnings.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HOOK="$ROOT/.claude/hooks/validate-note.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
pass=0; fail=0

cat > "$TMP/vault-manifest.json" <<'JSON'
{ "frontmatter_required": { "global": ["title","date","tags"] } }
JSON

# bad note: no frontmatter, >300 chars, no wikilink
{ printf 'no frontmatter here. '; head -c 400 < /dev/zero | tr '\0' 'x'; printf '\n'; } > "$TMP/bad.md"

# good note: required fields + a wikilink
cat > "$TMP/good.md" <<'MD'
---
title: Test note
date: 2026-05-29
tags: [test]
---
Body that links to [[Home]] and has enough text to be a real note.
MD

# Node here is native on Windows; convert msys paths so the JSON file_path resolves.
# (MSYS only path-converts command-line args, not stdin content.) No-op elsewhere.
to_native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s' "$1"; fi; }
run_hook() { printf '{"tool_input":{"file_path":"%s"}}' "$(to_native "$1")" | node "$HOOK"; }

out=$(run_hook "$TMP/bad.md")
if echo "$out" | grep -q 'Missing YAML frontmatter'; then echo "ok  : bad note warned"; pass=$((pass+1)); else echo "FAIL: bad note not warned [$out]"; fail=$((fail+1)); fi

out=$(run_hook "$TMP/good.md")
if [ -z "$out" ]; then echo "ok  : good note silent"; pass=$((pass+1)); else echo "FAIL: good note warned [$out]"; fail=$((fail+1)); fi

mkdir -p "$TMP/templates"; cp "$TMP/bad.md" "$TMP/templates/t.md"
out=$(run_hook "$TMP/templates/t.md")
if [ -z "$out" ]; then echo "ok  : templates skipped"; pass=$((pass+1)); else echo "FAIL: templates not skipped [$out]"; fail=$((fail+1)); fi

echo "---"; echo "PASS=$pass FAIL=$fail"
[ "$fail" -eq 0 ]
