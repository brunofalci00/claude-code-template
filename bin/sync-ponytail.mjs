#!/usr/bin/env node
// bin/sync-ponytail.mjs — thin wrapper over the source-agnostic engine (bin/sync-source.mjs) with
// ponytail defaults. ponytail vendors advisory-only skills into its OWN ledger region
// `curation-table:ponytail` — it never touches ecc's region. Files copied VERBATIM.
//
// Usage: node bin/sync-ponytail.mjs --ponytail <path-to-ponytail-clone> [--write]
//        PONYTAIL_PATH=<path> node bin/sync-ponytail.mjs [--write]
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncSource, TEMPLATE } from "./sync-source.mjs";

const MANIFEST = "ponytail-curation.manifest.json";

export function syncPonytail({ template = TEMPLATE, ponytailPath, write = false, log = () => {} }) {
  return syncSource({ template, sourceName: "ponytail", sourceLabel: "ponytail", manifestFilename: MANIFEST, sourcePath: ponytailPath, regionMarker: "curation-table:ponytail", write, log });
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const pi = argv.indexOf("--ponytail");
  const ponytailPath = pi >= 0 && argv[pi + 1] ? resolve(argv[pi + 1]) : (process.env.PONYTAIL_PATH ? resolve(process.env.PONYTAIL_PATH) : null);
  try {
    const r = syncPonytail({ ponytailPath, write, log: (m) => console.log(`[${write ? "WRITE" : "DRY "}] ${m}`) });
    console.log(`\n${write ? "Vendored" : "Would vendor"} ${r.applied.length} assets from ponytail@${r.commit}.${r.missing.length ? ` MISSING: ${r.missing.length} (${r.missing.join(", ")})` : ""}`);
    if (!write) console.log("Re-run with --write to apply.");
  } catch (e) { console.error(e.message); process.exit(1); }
}
