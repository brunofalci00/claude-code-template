#!/usr/bin/env bash
# Domain-profile test for the SessionStart hook: the vault declares where things live
# via `paths` in vault-manifest.json instead of the PARA defaults. Complements
# run-session-start.sh, which covers the default layout.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HOOK="$ROOT/.claude/hooks/vault-session-start.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
pass=0; fail=0

mkdir -p "$TMP/Vault/00-MOC" "$TMP/Vault/01-Produto" "$TMP/Vault/_inbox"
printf -- '---\ntipo: moc\nstatus: ativo\natualizado: 2026-07-28\n---\n# Norte\nShip the thing.\n' > "$TMP/Vault/00-MOC/Norte.md"
printf -- '---\ntipo: moc\nstatus: ativo\natualizado: 2026-07-28\n---\n# Decisoes\n' > "$TMP/Vault/00-MOC/Decisoes.md"
printf -- '---\ntipo: produto\nstatus: aberto\natualizado: 2026-07-28\n---\n# Oferta\n' > "$TMP/Vault/01-Produto/Oferta.md"
printf 'raw capture\n' > "$TMP/Vault/_inbox/note.md"

cat > "$TMP/vault-manifest.json" <<'JSON'
{
  "qmd_index": "testfixture-domain",
  "paths": {
    "north_star": "Vault/00-MOC/Norte.md",
    "brain_dir": "Vault/00-MOC",
    "projects_dir": "Vault/01-Produto",
    "inbox_dir": "Vault/_inbox"
  }
}
JSON

out=$(CLAUDE_PROJECT_DIR="$TMP" VAULT_SESSION_SKIP_REINDEX=1 node "$HOOK")
code=$?

check() { # <needle> <label>
  if printf '%s' "$out" | grep -qF "$1"; then echo "ok  : $2"; pass=$((pass+1));
  else echo "FAIL: missing '$1' ($2)"; fail=$((fail+1)); fi
}
absent() { # <needle> <label>
  if printf '%s' "$out" | grep -qF "$1"; then echo "FAIL: unexpected '$1' ($2)"; fail=$((fail+1));
  else echo "ok  : $2"; pass=$((pass+1)); fi
}

[ "$code" -eq 0 ] && { echo "ok  : exit 0"; pass=$((pass+1)); } || { echo "FAIL: exit $code"; fail=$((fail+1)); }
check  "Ship the thing."   "north_star read from manifest path"
check  "[[Decisoes]]"      "brain_dir read from manifest path"
check  "Oferta"            "projects_dir read from manifest path"
check  "Vault/_inbox/"     "inbox_dir read from manifest path"
absent "(none)"            "no empty sections on a non-PARA vault"
absent "brain/North Star"  "no hardcoded PARA path leaks into the output"

echo "---"; echo "PASS=$pass FAIL=$fail"
[ "$fail" -eq 0 ]
