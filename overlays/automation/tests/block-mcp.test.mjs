import { test } from "node:test";
import assert from "node:assert/strict";
import { isMcpWrite } from "../.claude/hooks/block-mcp.mjs";

test("flags write-ish MCP tools", () => {
  assert.equal(isMcpWrite("mcp__n8n-mcp__n8n_trigger_webhook_workflow"), true);
  assert.equal(isMcpWrite("mcp__n8n-mcp__n8n_create_workflow"), true);
  assert.equal(isMcpWrite("mcp__n8n-mcp__n8n_update_full_workflow"), true);
  assert.equal(isMcpWrite("mcp__github__create_pull_request"), true);
  assert.equal(isMcpWrite("mcp__postgres__delete_rows"), true);
  assert.equal(isMcpWrite("mcp__x__config_update"), true);      // verbo no fim do nome
});

test("ignores read-ish MCP tools and non-MCP", () => {
  assert.equal(isMcpWrite("mcp__n8n-mcp__n8n_list_workflows"), false);
  assert.equal(isMcpWrite("mcp__github__get_issue"), false);
  assert.equal(isMcpWrite("mcp__slack__get_updates"), false);   // "get" read; "update" só substring de "updates"
  assert.equal(isMcpWrite("mcp__x__list_changes"), false);
  assert.equal(isMcpWrite("Bash"), false);
  assert.equal(isMcpWrite(""), false);
});
