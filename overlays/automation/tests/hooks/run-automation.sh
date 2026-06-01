#!/usr/bin/env bash
# Hook test runner for the automation overlay. Pipes sample hook JSON into each hook
# and checks the decision. Mirrors tests/hooks/run.sh.
set -u
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"          # repo root from overlays/automation/tests/hooks/
HOOKS="$ROOT/overlays/automation/.claude/hooks"
pass=0; fail=0

# assert_deny <hook> <json> <label>
assert_deny() {
  out=$(printf '%s' "$2" | node "$HOOKS/$1")
  if echo "$out" | grep -q '"permissionDecision":"deny"'; then
    echo "ok  : $3"; pass=$((pass+1))
  else
    echo "FAIL: expected deny -> $3 :: got [$out]"; fail=$((fail+1))
  fi
}
# assert_pass <hook> <json> <label>  (pass-through = empty stdout, exit 0)
assert_pass() {
  out=$(printf '%s' "$2" | node "$HOOKS/$1")
  if [ -z "$out" ]; then
    echo "ok  : $3"; pass=$((pass+1))
  else
    echo "FAIL: expected pass-through -> $3 :: got [$out]"; fail=$((fail+1))
  fi
}

echo "## block-prod.mjs"
assert_deny block-prod.mjs '{"tool_input":{"command":"terraform apply"}}'                 "terraform apply blocked"
assert_deny block-prod.mjs '{"tool_input":{"command":"kubectl delete pod x -n production"}}' "kubectl delete prod blocked"
assert_deny block-prod.mjs '{"tool_input":{"command":"psql -c \"DROP TABLE users\""}}'     "drop table blocked"
assert_pass block-prod.mjs '{"tool_input":{"command":"terraform plan"}}'                   "terraform plan ok"
assert_pass block-prod.mjs '{"tool_input":{"command":"kubectl get pods -n prod"}}'         "kubectl get ok"

echo "## block-mcp.mjs"
assert_deny block-mcp.mjs '{"tool_name":"mcp__n8n-mcp__n8n_create_workflow"}'              "mcp create blocked"
assert_deny block-mcp.mjs '{"tool_name":"mcp__github__create_pull_request"}'               "mcp github create blocked"
assert_pass block-mcp.mjs '{"tool_name":"mcp__n8n-mcp__n8n_list_workflows"}'               "mcp list ok"
assert_pass block-mcp.mjs '{"tool_name":"mcp__slack__get_updates"}'                        "mcp get_updates ok"

echo "---"; echo "PASS=$pass FAIL=$fail"
[ "$fail" -eq 0 ]
