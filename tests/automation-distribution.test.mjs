import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const A = join(ROOT, "overlays", "automation");

test("F4: stack device-distribution + comandos do Parque existem", () => {
  assert.ok(existsSync(join(A, "stacks", "device-distribution.md")), "device-distribution.md ausente");
  for (const c of ["deploy-mobile", "check-device-health"]) assert.ok(existsSync(join(A, ".claude", "commands", `${c}.md`)), `comando ${c} ausente`);
});

test("F4: comandos do Parque são seguros por default (dry-run / read-only)", () => {
  assert.match(readFileSync(join(A, ".claude", "commands", "deploy-mobile.md"), "utf8"), /DRY-RUN|dry-run/i);
  assert.match(readFileSync(join(A, ".claude", "commands", "check-device-health.md"), "utf8"), /read-only/i);
});

test("F4: automation MCP oferece posthog", () => {
  const mcp = JSON.parse(readFileSync(join(A, "mcp.example.json"), "utf8"));
  assert.ok(mcp.mcpServers.posthog, "posthog MCP ausente");
});
