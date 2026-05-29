# Stack adapter — n8n

Drive [n8n](https://n8n.io) workflows from Claude via the **n8n MCP server** (`n8n-mcp`).

## Wiring
Add the n8n MCP server to `.mcp.json` (see `mcp.example.json`) with your n8n instance URL and an
API key in the environment (not committed). Once connected, tools appear as `mcp__n8n-mcp__*`.

## Useful tools (read/validate before you mutate)
- Discover: `mcp__n8n-mcp__search_nodes`, `get_node_essentials`, `list_nodes`.
- Build: `n8n_create_workflow`, `n8n_update_partial_workflow`.
- **Validate before activating**: `validate_workflow` (and `validate_workflow_connections` /
  `validate_workflow_expressions`) — never activate an unvalidated workflow.
- Run/inspect: `n8n_trigger_webhook_workflow`, `n8n_list_executions`, `n8n_get_execution`.

## Safety
- Treat workflow activation and webhook triggers that hit production as production ops — gate
  them (the `block-prod` hook + a confirmation; add n8n-specific patterns to
  `.claude/block-prod.patterns.json` if you invoke n8n via shell).
- Validate → dry-run/test execution → activate. Keep credentials in n8n's own credential store,
  referenced by id; never inline secrets in a workflow JSON you commit.
- Record created/updated workflow ids to `runs/` for auditability.
