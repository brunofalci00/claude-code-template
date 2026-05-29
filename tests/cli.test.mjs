// Unit tests for the installer CLI's pure helpers — no filesystem/prompts needed.
// Run: node --test tests/cli.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseArgs, fillPlaceholders, nextSteps } from "../bin/cli.mjs";

test("parseArgs reads target + overlay positionals and flags", () => {
  const a = parseArgs(["./proj", "vault", "--name", "Demo", "--qmd-index", "demo", "--yes", "--force"]);
  assert.equal(a.target, "./proj");
  assert.equal(a.overlay, "vault");
  assert.equal(a.name, "Demo");
  assert.equal(a.qmdIndex, "demo");
  assert.equal(a.yes, true);
  assert.equal(a.force, true);
  assert.equal(a.help, false);
});

test("parseArgs supports --overlay flag form and defaults", () => {
  const a = parseArgs(["./proj", "--overlay", "product"]);
  assert.equal(a.target, "./proj");
  assert.equal(a.overlay, "product");
  assert.equal(a.yes, false);
  assert.equal(a.force, false);
});

test("parseArgs detects --help and missing target", () => {
  assert.equal(parseArgs(["--help"]).help, true);
  assert.equal(parseArgs([]).target, null);
});

test("fillPlaceholders replaces <PROJECT_NAME> in CLAUDE-like text", () => {
  const out = fillPlaceholders("# <PROJECT_NAME> — manual\nPurpose: <PROJECT_NAME>", { name: "Acme" });
  assert.equal(out.includes("<PROJECT_NAME>"), false);
  assert.equal(out.includes("Acme"), true);
});

test("fillPlaceholders is a no-op when no name given", () => {
  const text = "# <PROJECT_NAME>";
  assert.equal(fillPlaceholders(text, {}), text);
});

test("fillManifestIndex sets qmd_index (separate helper via fillPlaceholders manifest mode)", () => {
  const manifest = '{\n  "qmd_index": "<vault-name>",\n  "other": 1\n}';
  const out = fillPlaceholders(manifest, { qmdIndex: "myvault", isManifest: true });
  assert.equal(out.includes("<vault-name>"), false);
  assert.equal(out.includes('"qmd_index": "myvault"'), true);
});

test("nextSteps returns a non-empty, overlay-specific checklist that points to SETUP.md", () => {
  for (const ov of ["vault", "product", "automation", "library"]) {
    const steps = nextSteps(ov);
    assert.equal(Array.isArray(steps) && steps.length > 0, true, `${ov} has steps`);
    assert.equal(steps.some((s) => /SETUP\.md/.test(s)), true, `${ov} cites SETUP.md`);
  }
  const join = (ov) => nextSteps(ov).join("\n");
  assert.match(join("vault"), /qmd|@tobilu|obsidian-skills/i);
  assert.match(join("product"), /specify|spec-kit/i);
  assert.match(join("product"), /ANTHROPIC_API_KEY/);
  assert.match(join("automation"), /ANTHROPIC_API_KEY|block-prod/i);
  assert.match(join("library"), /publish|changelog/i);
});
