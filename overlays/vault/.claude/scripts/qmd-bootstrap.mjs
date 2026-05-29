#!/usr/bin/env node
// One-time index bootstrap for a fresh vault clone. Reads qmd_index from
// vault-manifest.json (two levels up), registers the collection, then runs
// `update` (BM25) and `embed` (vectors) in the foreground so the model
// download on first run is visible. Idempotent — safe to re-run.
//
// Usage: node .claude/scripts/qmd-bootstrap.mjs
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveQmdEntry, buildQmdCommand, readQmdIndex, qmdArgs } from "./lib-qmd.mjs";

const vaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

let manifest;
try {
  manifest = readFileSync(join(vaultRoot, "vault-manifest.json"), "utf8");
} catch {
  console.error("qmd-bootstrap: vault-manifest.json not found at vault root.");
  process.exit(1);
}

// Catch the unedited placeholder first so the message is actionable (the
// validity check below would otherwise just say "invalid" for the angle brackets).
let rawIndex = null;
try { rawIndex = JSON.parse(manifest).qmd_index; } catch { /* handled below */ }
if (typeof rawIndex === "string" && rawIndex.includes("<")) {
  console.error('qmd-bootstrap: set a real, unique "qmd_index" in vault-manifest.json (still a "<...>" placeholder).');
  process.exit(1);
}

const index = readQmdIndex(manifest);
if (!index) {
  console.error("qmd-bootstrap: 'qmd_index' is missing or invalid in vault-manifest.json.");
  process.exit(1);
}

const entry = resolveQmdEntry();
if (entry === null) {
  console.error("qmd-bootstrap: @tobilu/qmd not found. Install it:\n  npm install -g @tobilu/qmd");
  process.exit(1);
}

function runStep(label, sub, timeoutMs) {
  const { cmd, args, shell } = buildQmdCommand(entry, qmdArgs(index, sub));
  console.log(`qmd-bootstrap: ${label} ...`);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell, timeout: timeoutMs, cwd: vaultRoot });
  // collection add is idempotent; a non-zero "already exists" is benign and we keep going.
  return r.status ?? 0;
}

// Register this folder as a named collection (idempotent), then index.
runStep("register collection", ["collection", "add", ".", "--name", index, "--mask", "**/*.md"], 60_000);
runStep("update (BM25 index)", ["update"], 120_000);
runStep("embed (vector index — first run may download the model)", ["embed"], 600_000);

console.log(`qmd-bootstrap: done. Index "${index}" is ready.`);
process.exit(0);
