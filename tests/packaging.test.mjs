import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8"));

test("every package.json files[] entry exists on disk", () => {
  for (const f of pkg.files || []) assert.ok(existsSync(join(REPO, f)), `files[] entry missing: ${f}`);
});
test("declared license has a LICENSE file", () => {
  if (pkg.license) assert.ok(existsSync(join(REPO, "LICENSE")), "license declared but no LICENSE file");
});
