import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const P = join(ROOT, "overlays", "product", ".claude");

test("F2: web skills + agents vendored into the product overlay", () => {
  for (const s of ["react-patterns", "react-performance"]) assert.ok(existsSync(join(P, "skills", s, "SKILL.md")), `missing skill ${s}`);
  for (const a of ["react-reviewer", "database-reviewer"]) assert.ok(existsSync(join(P, "agents", `${a}.md`)), `missing agent ${a}`);
});

test("F2: web review commands dispatch the right subagents", () => {
  assert.match(readFileSync(join(P, "commands", "review-frontend.md"), "utf8"), /react-reviewer/);
  assert.match(readFileSync(join(P, "commands", "review-db.md"), "utf8"), /database-reviewer/);
});

test("F2: product MCP example offers a read-only Supabase server", () => {
  const mcp = JSON.parse(readFileSync(join(ROOT, "overlays", "product", "mcp.example.json"), "utf8"));
  assert.ok(mcp.mcpServers.supabase, "supabase MCP missing");
  assert.ok(mcp.mcpServers.supabase.args.includes("--read-only"), "supabase MCP should be read-only");
});
