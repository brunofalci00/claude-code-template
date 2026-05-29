// Shared QMD invocation helpers (plain ESM, zero deps).
// Adapted from breferrari/obsidian-mind (lib/qmd.ts + qmd-mcp.mjs).
// MIT License — Copyright (c) 2026 Brenno Ferrari. See THIRD_PARTY.md.
// Tested against @tobilu/qmd 2.5.1.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { isAbsolute, join } from "node:path";

const require = createRequire(import.meta.url);

/**
 * Locate @tobilu/qmd's real JS entrypoint. Returns an absolute path or null.
 * Tries normal resolution first, then falls back to `npm root -g` for global
 * installs that aren't on this module's resolution path (the common case on
 * Windows, where qmd is installed globally).
 */
export function resolveQmdEntry() {
  try { return require.resolve("@tobilu/qmd/dist/cli/qmd.js"); } catch { /* fall through */ }
  const r = spawnSync("npm root -g", { shell: true, encoding: "utf8", timeout: 3000 });
  if (r.error || r.signal !== null || r.status !== 0) return null;
  const root = (r.stdout ?? "").trim();
  if (root === "" || !isAbsolute(root)) return null;
  const entry = join(root, "@tobilu", "qmd", "dist", "cli", "qmd.js");
  return existsSync(entry) ? entry : null;
}

/**
 * Build the (cmd, args, shell) tuple for a qmd invocation. With a resolved
 * entry, run it via the current Node binary (no shell, identical on every
 * platform). Without one, fall back to `qmd` via the platform shell as a
 * single command string (avoids Node 24 DEP0190 from args+shell concat).
 */
export function buildQmdCommand(entry, subArgs) {
  return entry
    ? { cmd: process.execPath, args: [entry, ...subArgs], shell: false }
    : { cmd: ["qmd", ...subArgs].join(" "), args: [], shell: true };
}

const QMD_INDEX_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Extract a valid `qmd_index` from a vault-manifest.json string, or null when
 * absent/malformed/invalid. Rejects path separators and parent-dir refs.
 */
export function readQmdIndex(manifestJson) {
  if (manifestJson == null) return null;
  try {
    const p = JSON.parse(manifestJson);
    if (p && typeof p === "object" && typeof p.qmd_index === "string" && QMD_INDEX_PATTERN.test(p.qmd_index)) {
      return p.qmd_index;
    }
  } catch { /* malformed → treat as missing */ }
  return null;
}

/** Prepend `--index <name>` to a qmd subcommand when an index is configured. */
export function qmdArgs(index, sub) {
  return index ? ["--index", index, ...sub] : [...sub];
}
