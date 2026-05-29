#!/usr/bin/env node
// PreToolUse hook (matcher: Bash).
// Blocks structurally dangerous shell commands the permission deny-list can't reliably express.
// Contract: reads the hook payload as JSON on stdin. To BLOCK, prints a PreToolUse
// permissionDecision:"deny" object and exits 0. Empty stdout + exit 0 = defer to the
// normal permission flow (allow/ask per settings.json).
import { readFileSync } from "node:fs";

function readStdin() {
  try { return readFileSync(0, "utf8"); } catch { return ""; }
}

let cmd = "";
try {
  const data = JSON.parse(readStdin() || "{}");
  cmd = (data.tool_input && data.tool_input.command) || "";
} catch {
  process.exit(0); // unparseable -> don't block
}

const RULES = [
  { re: /\brm\s+-[a-z]*r[a-z]*f?\b[^|;&]*?\s(\/\*?|~\/?\*?|\$HOME\/?\*?|\*)(\s|;|$)/i,
    msg: "Recursive force-delete targeting root/home/glob is blocked." },
  { re: /:\s*\(\s*\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
    msg: "Fork bomb pattern is blocked." },
  { re: /git\s+push\b[^|;&]*?\s(--force(?:-with-lease)?|-f)\b[^|;&]*?\b(main|master)\b/i,
    msg: "Force-pushing to main/master is blocked." },
  { re: /git\s+push\b[^|;&]*?\b(main|master)\b[^|;&]*?\s(--force(?:-with-lease)?|-f)\b/i,
    msg: "Force-pushing to main/master is blocked." },
  { re: /(curl|wget)\b[^|]*\|\s*(sudo\s+)?(sh|bash|zsh)\b/i,
    msg: "Piping a downloaded script directly into a shell is blocked." },
];

for (const rule of RULES) {
  if (rule.re.test(cmd)) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: rule.msg,
      },
    }));
    process.exit(0);
  }
}
process.exit(0);
