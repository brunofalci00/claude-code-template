#!/usr/bin/env node
// PreToolUse hook (matcher: Bash). Best-effort "quebra-molas" contra comandos Bash
// estruturalmente destrutivos — NÃO é uma fronteira de segurança. A fronteira real é o
// permission-flow do settings.json + revisão humana. Bypass por obfuscação é sempre possível
// (alias, eval, base64, env var); este hook só eleva o atrito nos casos óbvios.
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

// Normalizar p/ derrotar bypass por aspas: rm -rf "/" -> rm -rf /
const bare = cmd.replace(/['"]/g, "");

const RULES = [
  // Recursive delete guard. Fires on: a recursive flag in any letter order
  // (-rf / -fr / -r / --recursive) PLUS a dangerous target — system roots
  // (/etc /usr /var ...), bare /, ~ or ~/subtree, $HOME, or a bare *.
  // Relative paths (./dist, node_modules, /tmp/x) are intentionally NOT blocked.
  // Known limitation: flags must precede the target; `rm <path> -rf` (path-first)
  // is a known bypass — acceptable, this hook is a best-effort speed-bump (see header).
  { re: /\brm\b[^|;&]*\s(-[a-z]*r[a-z]*|--recursive)\b[^|;&]*\s(\/(bin|boot|dev|etc|lib|lib64|opt|proc|root|sbin|srv|sys|usr|var|home)(\/\S*)?|\/(\s|;|&|\||$)|\/\*|~(\/\S*)?(\s|;|&|\||$)|~\/\S*$|\$HOME\S*|\*)(\s|;|&|\||$)?/i,
    msg: "Recursive delete targeting a system path / home / glob is blocked." },
  { re: /:\s*\(\s*\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
    msg: "Fork bomb pattern is blocked." },
  // Plain --force/-f push (sem lease) em qualquer branch; e force-with-lease em main/master
  { re: /git\s+push\b[^|;&]*\s(--force(?!-with-lease)|-f)\b/i,
    msg: "Plain --force push is blocked — use --force-with-lease deliberately." },
  { re: /git\s+push\b[^|;&]*(\b(main|master)\b[^|;&]*\s(--force(?:-with-lease)?|-f)\b|\s(--force(?:-with-lease)?|-f)\b[^|;&]*\b(main|master)\b)/i,
    msg: "Force-pushing to main/master is blocked." },
  { re: /\b(curl|wget)\b[\s\S]*?(\|\s*(sudo\s+)?(sh|bash|zsh)\b|(-o|-O|--output)\s+\S+[\s\S]*?(&&|;)\s*(sudo\s+)?(sh|bash|zsh)\b)/i,
    msg: "Downloading and executing a script is blocked." },
  // --- Secret access via shell (deny-list só cobre Read/Edit, não Bash) ---
  { re: /\b(cat|less|more|head|tail|bat|tac|xxd|od|strings|nl|cp|mv|scp|rsync)\b[^|;&]*[\s'"=\/]\.env(\.[\w-]+)?([\s'";&|]|$)/i,
    msg: "Reading .env via shell is blocked — use env vars / a secrets manager." },
  { re: /\b(cat|less|more|head|tail|bat|tac|xxd|od|strings|nl|cp|mv|scp|rsync)\b[^|;&]*([\s'"=\/]secrets?\/|\.(pem|key|p12|pfx|keystore|jks)([\s'";&|]|$)|[\s'"=\/](id_rsa|id_ed25519)([\s'";.&|]|$))/i,
    msg: "Reading secret/key files via shell is blocked." },
  { re: />{1,2}\s*['"]?(\.env(\.[\w-]+)?|[^\s'";|&]*\.(pem|key|p12|pfx|keystore|jks))\b|\btee\b[^|;&]*(\.env(\.[\w-]+)?|\.(pem|key|p12|pfx|keystore|jks))\b/i,
    msg: "Writing secret/key files via shell is blocked." },
];

for (const rule of RULES) {
  if (rule.re.test(bare)) {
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
