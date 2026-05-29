#!/usr/bin/env node
// PreToolUse hook (matcher: Bash). Deterministic pre-commit secret gate: when the
// command is a `git commit`, scan the staged diff and DENY the commit if it would
// introduce a secret. Fast and high-signal — low false-positive. Deeper review
// (style, bugs, debug leftovers) belongs to the /review command and CI, not here.
//
// Contract: deny via { hookSpecificOutput: { permissionDecision: "deny", ... } } + exit 0.
// Empty stdout + exit 0 = defer to the normal permission flow.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

// Patterns checked against ADDED lines of the staged diff.
const SECRET_RULES = [
  { re: /AKIA[0-9A-Z]{16}/, reason: "AWS access key id" },
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, reason: "private key block" },
  { re: /\b(gh[pousr]_[A-Za-z0-9]{16,})/, reason: "GitHub token" },
  { re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/, reason: "Slack token" },
  // key/secret/token/password assigned a quoted literal of >=8 non-placeholder chars
  { re: /(?:api[_-]?key|secret|token|password|passwd|pwd|access[_-]?token)\s*[:=]\s*["']([^"'<>\s]{8,})["']/i,
    reason: "hardcoded secret/token/password literal" },
];

/**
 * Scan a unified diff and return findings on ADDED lines only.
 * Pure (no IO) so it can be unit-tested. Returns [{ line, reason }].
 */
export function scanStagedDiff(diffText) {
  const findings = [];
  for (const raw of String(diffText).split(/\r?\n/)) {
    if (!raw.startsWith("+") || raw.startsWith("+++")) continue;
    const line = raw.slice(1);
    for (const rule of SECRET_RULES) {
      if (rule.re.test(line)) { findings.push({ line: line.trim(), reason: rule.reason }); break; }
    }
  }
  return findings;
}

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  let cmd = "";
  try { const d = JSON.parse(readStdin() || "{}"); cmd = (d.tool_input && d.tool_input.command) || ""; }
  catch { process.exit(0); }

  if (/\bgit\s+commit\b/.test(cmd)) {
    let diff = "";
    try { diff = spawnSync("git", ["diff", "--cached", "--unified=0"], { encoding: "utf8", timeout: 10_000 }).stdout || ""; }
    catch { diff = ""; }
    const findings = scanStagedDiff(diff);
    if (findings.length > 0) {
      const list = findings.slice(0, 10).map((f) => `  - ${f.reason}: ${f.line}`).join("\n");
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason:
            "Commit blocked — the staged diff looks like it contains secrets:\n" + list +
            "\nRemove them (use env vars / a secrets manager) and re-stage.",
        },
      }));
      process.exit(0);
    }
  }
  process.exit(0);
}
