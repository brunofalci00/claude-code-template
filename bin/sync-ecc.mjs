#!/usr/bin/env node
// bin/sync-ecc.mjs — thin wrapper over the source-agnostic engine (bin/sync-source.mjs) with ecc defaults.
// ecc keeps the historical PLAIN ledger region `curation-table` (backward-compatible; no churn to the
// existing docs/CURATION.md region or tests). Re-exports the names the ecc test imports.
//
// Usage: node bin/sync-ecc.mjs --ecc <path-to-ecc-clone> [--write]
//        ECC_PATH=<path> node bin/sync-ecc.mjs [--write]
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncSource, loadManifest as loadManifestBase, curationTable as curationTableBase, replaceRegion, TEMPLATE } from "./sync-source.mjs";

const MANIFEST = "ecc-curation.manifest.json";

export { replaceRegion };
export function loadManifest(template = TEMPLATE) { return loadManifestBase(template, MANIFEST); }
export function curationTable(entries) { return curationTableBase(entries, "ecc"); }
export function syncEcc({ template = TEMPLATE, eccPath, write = false, log = () => {} }) {
  return syncSource({ template, sourceName: "ecc", sourceLabel: "ecc", manifestFilename: MANIFEST, sourcePath: eccPath, regionMarker: "curation-table", write, log });
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const ei = argv.indexOf("--ecc");
  const eccPath = ei >= 0 && argv[ei + 1] ? resolve(argv[ei + 1]) : (process.env.ECC_PATH ? resolve(process.env.ECC_PATH) : null);
  try {
    const r = syncEcc({ eccPath, write, log: (m) => console.log(`[${write ? "WRITE" : "DRY "}] ${m}`) });
    console.log(`\n${write ? "Vendored" : "Would vendor"} ${r.applied.length} assets from ecc@${r.commit}.${r.missing.length ? ` MISSING: ${r.missing.length} (${r.missing.join(", ")})` : ""}`);
    if (!write) console.log("Re-run with --write to apply.");
  } catch (e) { console.error(e.message); process.exit(1); }
}
