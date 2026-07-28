#!/usr/bin/env bash
# Domain-profile tests for the vault note validator: conventions come from
# vault-manifest.json, not from constants in the hook. Complements run-vault.sh,
# which covers the default PARA profile.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HOOK="$ROOT/.claude/hooks/validate-note.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
pass=0; fail=0

# A vault on its own taxonomy: PT-BR frontmatter, prose that is NOT notes under docs/.
cat > "$TMP/vault-manifest.json" <<'JSON'
{
  "frontmatter_required": { "global": ["tipo", "status", "atualizado"] },
  "validation": {
    "skip_segments": ["/docs/", "/vendor/"],
    "skip_basenames": ["MEMORY.md"]
  }
}
JSON

mkdir -p "$TMP/Produtos" "$TMP/docs" "$TMP/vendor" "$TMP/templates"

cat > "$TMP/Produtos/ok.md" <<'MD'
---
tipo: produto
status: ativo
atualizado: 2026-07-28
---
Nota válida que aponta para [[Home]] e tem texto suficiente para passar dos trezentos
caracteres exigidos pela checagem de wikilink, então precisa de um pouco mais de corpo
aqui para o teste ser honesto e não passar por acidente de tamanho do arquivo.
MD

# same note, but missing `tipo` — must warn about the DOMAIN field, not about `title`
sed 's/^tipo: produto$/categoria: produto/' "$TMP/Produtos/ok.md" > "$TMP/Produtos/faltando.md"

# prose outside the note folders: skipped because the manifest says so
{ printf 'handoff doc, no frontmatter. '; head -c 400 < /dev/zero | tr '\0' 'x'; printf '\n'; } > "$TMP/docs/04-ESTADO.md"
cp "$TMP/docs/04-ESTADO.md" "$TMP/vendor/readme-ish.md"
cp "$TMP/docs/04-ESTADO.md" "$TMP/MEMORY.md"
# default skips must still apply even though the manifest declared its own list
cp "$TMP/docs/04-ESTADO.md" "$TMP/templates/t.md"

to_native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s' "$1"; fi; }
run_hook() { printf '{"tool_input":{"file_path":"%s"}}' "$(to_native "$1")" | node "$HOOK"; }

want_silent() { # <file> <label>
  out=$(run_hook "$1")
  if [ -z "$out" ]; then echo "ok  : $2"; pass=$((pass+1));
  else echo "FAIL: $2 warned [$out]"; fail=$((fail+1)); fi
}
want_warn() { # <file> <needle> <label>
  out=$(run_hook "$1")
  if printf '%s' "$out" | grep -qF "$2"; then echo "ok  : $3"; pass=$((pass+1));
  else echo "FAIL: $3 — missing '$2' [$out]"; fail=$((fail+1)); fi
}

want_silent "$TMP/Produtos/ok.md"      "domain note with tipo/status/atualizado is silent"
want_warn   "$TMP/Produtos/faltando.md" 'Missing `tipo`' "warns on the DOMAIN field, not on title/date/tags"
want_silent "$TMP/docs/04-ESTADO.md"   "manifest skip_segments: /docs/ skipped"
want_silent "$TMP/vendor/readme-ish.md" "manifest skip_segments: /vendor/ skipped"
want_silent "$TMP/MEMORY.md"           "manifest skip_basenames: MEMORY.md skipped"
want_silent "$TMP/templates/t.md"      "built-in skips still apply alongside manifest ones"

echo "---"; echo "PASS=$pass FAIL=$fail"
[ "$fail" -eq 0 ]
