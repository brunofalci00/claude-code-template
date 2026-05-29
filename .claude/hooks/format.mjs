#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write|MultiEdit).
// Best-effort formatter: runs a known formatter for the file's extension IF it is
// installed locally. NEVER blocks — always exits 0, swallows every error. The model
// already writes well-formatted code; this just covers the last 10% to keep CI green.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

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
if (!fp) process.exit(0);

const ext = (String(fp).split(".").pop() || "").toLowerCase();
// shell:true so a missing binary fails quietly instead of throwing ENOENT.
const run = (bin, args) => { try { spawnSync(bin, args, { stdio: "ignore", shell: true }); } catch { /* ignore */ } };

const PRETTIER = ["js","jsx","ts","tsx","mjs","cjs","json","jsonc","css","scss","less","html","md","mdx","yaml","yml"];
try {
  if (PRETTIER.includes(ext))      run("npx", ["--no-install", "prettier", "--write", fp]);
  else if (ext === "py")           run("black", ["-q", fp]);
  else if (ext === "go")           run("gofmt", ["-w", fp]);
  else if (ext === "rs")           run("rustfmt", [fp]);
} catch { /* never block on formatting */ }
process.exit(0);
