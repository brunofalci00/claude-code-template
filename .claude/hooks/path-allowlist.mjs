#!/usr/bin/env node
// PreToolUse hook (matcher: Edit|Write|MultiEdit).
// Denies writes to sensitive paths regardless of which write tool is used.
// Same contract as block-dangerous.mjs: deny via JSON + exit 0, else empty + exit 0.
import { readFileSync } from "node:fs";

function readStdin() {
  try { return readFileSync(0, "utf8"); } catch { return ""; }
}

let fp = "";
try {
  const data = JSON.parse(readStdin() || "{}");
  const ti = data.tool_input || {};
  fp = ti.file_path || ti.path || "";
} catch {
  process.exit(0);
}

const norm = String(fp).replace(/\\/g, "/");
const DENY = [
  { re: /(^|\/)\.env(\.|$)/i,                 msg: "Editing .env files is blocked." },
  { re: /(^|\/)secrets?\//i,                  msg: "Editing files under secrets/ is blocked." },
  { re: /\.(pem|key|p12|pfx|keystore|jks)$/i, msg: "Editing key/cert files is blocked." },
  { re: /(^|\/)\.git\//i,                     msg: "Editing the .git directory is blocked." },
  { re: /(^|\/)(id_rsa|id_ed25519)(\.|$)/i,   msg: "Editing SSH private keys is blocked." },
  { re: /(^|\/)credentials(\.|\/|$)/i,        msg: "Editing credentials files is blocked." },
];

for (const d of DENY) {
  if (d.re.test(norm)) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: d.msg,
      },
    }));
    process.exit(0);
  }
}
process.exit(0);
