#!/usr/bin/env node
// PreToolUse hook (matcher: Bash). In a headless/automation context there is no human
// to confirm an `ask`, so production/destructive operations are DENIED outright. This is
// belt-and-suspenders over a minimal allowlist. Defaults are conservative; extend with a
// `.claude/block-prod.patterns.json` (a JSON array of regex strings) for your stack.
//
// Deny contract: print { hookSpecificOutput: { permissionDecision: "deny", ... } } + exit 0.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_RULES = [
  { re: /\bterraform\s+(apply|destroy)\b/i, reason: "terraform apply/destroy (infrastructure change)" },
  { re: /\bkubectl\s+(delete|apply|rollout|scale|drain|cordon|patch|replace)\b[\s\S]*?(--namespace|-n)[=\s]+["']?(prod|production)\b/i,
    reason: "destructive kubectl against a prod namespace" },
  { re: /\b(deploy|publish|release)\b[\s\S]*?(--prod(uction)?\b|production|env[ =]+prod)/i,
    reason: "deploy/publish to production" },
  { re: /\b(drop\s+table|truncate(\s+table)?|delete\s+from)\b/i, reason: "destructive SQL" },
];

/**
 * Return findings (possibly empty) for a command. Pure — no IO — so it's unit-tested.
 * `extraPatterns` is a list of regex strings (loaded from config by the hook entry).
 */
export function isProdDangerous(cmd, extraPatterns = []) {
  const s = String(cmd || "");
  const findings = [];
  for (const r of DEFAULT_RULES) if (r.re.test(s)) findings.push({ match: s, reason: r.reason });
  for (const p of extraPatterns) {
    try { if (new RegExp(p, "i").test(s)) findings.push({ match: s, reason: `custom rule: ${p}` }); }
    catch { /* ignore a malformed pattern */ }
  }
  return findings;
}

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }

function loadExtraPatterns(startDir) {
  let dir = startDir;
  for (let i = 0; i < 6; i++) {
    try {
      const arr = JSON.parse(readFileSync(join(dir, ".claude", "block-prod.patterns.json"), "utf8"));
      if (Array.isArray(arr)) return arr.filter((x) => typeof x === "string");
    } catch { /* keep walking */ }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return [];
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  let cmd = "";
  try { const d = JSON.parse(readStdin() || "{}"); cmd = (d.tool_input && d.tool_input.command) || ""; }
  catch { process.exit(0); }

  const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const findings = isProdDangerous(cmd, loadExtraPatterns(cwd));
  if (findings.length > 0) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `Blocked — production/destructive op detected (${findings[0].reason}). ` +
          "Headless automation must not change prod without explicit human approval. " +
          "Dry-run first with `claude -p ... --permission-mode plan`.",
      },
    }));
    process.exit(0);
  }
  process.exit(0);
}
