#!/usr/bin/env node
// PreToolUse hook (matcher: mcp__.*). Em automação headless não há humano p/ confirmar `ask`,
// então chamadas MCP "de escrita" são DENY por padrão. Limite: para servers genéricos (ex.
// Postgres com tool `query`), o nome da tool não revela intenção — a defesa real ali é um
// ROLE READ-ONLY no banco (ver mcp.example.json). Este hook pega tools com verbo de escrita no nome.
// Deny contract: print { hookSpecificOutput: { permissionDecision: "deny", ... } } + exit 0.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

// Verbo de escrita como token no nome da tool: precedido por `_` (separa segmentos como
// `n8n_create_workflow`) ou por `__` (separa server/tool). `n8n_list_workflows` e `get_issue`
// não casam — "list"/"get" não estão na lista e nenhum verbo aparece como token.
const WRITE_RE = /_(write|create|update|delete|drop|truncate|insert|upsert|patch|put|remove|trigger|execute|deploy|publish|send|merge)(?=_|$)/i;

/** Pure — testável. true se for uma tool MCP com verbo de escrita no nome. */
export function isMcpWrite(toolName) {
  const t = String(toolName || "");
  return /^mcp__/.test(t) && WRITE_RE.test(t);
}

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  let name = "";
  try { const d = JSON.parse(readStdin() || "{}"); name = d.tool_name || ""; }
  catch { process.exit(0); }
  if (isMcpWrite(name)) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `Blocked — MCP write-ish tool '${name}' in headless automation. ` +
          "Allowlist it explicitly via --allowedTools if intended, or run with human approval.",
      },
    }));
    process.exit(0);
  }
  process.exit(0);
}
