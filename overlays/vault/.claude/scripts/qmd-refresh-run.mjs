#!/usr/bin/env node
// Detached worker spawned by the qmd-refresh hook. Re-indexes the vault's BM25
// store with `qmd update` (fast, incremental). Reads qmd_index from the vault
// manifest two levels up. Best-effort: never throws, always exits 0.
// Vector `embed` is intentionally NOT run here — see qmd-bootstrap.mjs.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveQmdEntry, buildQmdCommand, readQmdIndex, qmdArgs } from "./lib-qmd.mjs";

const vaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

let manifest = null;
try { manifest = readFileSync(join(vaultRoot, "vault-manifest.json"), "utf8"); } catch { /* none */ }
const index = readQmdIndex(manifest);

const entry = resolveQmdEntry();
if (entry === null) process.exit(0);

const { cmd, args, shell } = buildQmdCommand(entry, qmdArgs(index, ["update"]));
try {
  spawnSync(cmd, args, { stdio: "ignore", shell, timeout: 60_000, cwd: vaultRoot });
} catch { /* best-effort */ }
process.exit(0);
