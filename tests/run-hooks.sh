#!/usr/bin/env bash
# Aggregator: runs every bash hook runner and fails if any one fails.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export VAULT_SESSION_SKIP_REINDEX=1
rc=0
for r in \
  "$ROOT/tests/hooks/run.sh" \
  "$ROOT/overlays/vault/tests/hooks/run-vault.sh" \
  "$ROOT/overlays/vault/tests/hooks/run-vault-domain.sh" \
  "$ROOT/overlays/vault/tests/hooks/run-session-start.sh" \
  "$ROOT/overlays/vault/tests/hooks/run-session-start-domain.sh" \
  "$ROOT/overlays/automation/tests/hooks/run-automation.sh"; do
  echo "=== $r ==="
  bash "$r" || rc=1
done
echo "=== run-hooks aggregate rc=$rc ==="
exit $rc
