// Unit tests for the pre-commit secret scanner — pure function, no git needed.
// Run: node --test overlays/product/tests/product.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { scanStagedDiff } from "../.claude/hooks/pre-commit-check.mjs";

// scanStagedDiff inspects ADDED lines (those starting with "+") of a unified diff.
const diff = (added) => added.map((l) => "+" + l).join("\n");

test("flags an AWS access key id", () => {
  const f = scanStagedDiff(diff(["const k = 'AKIAIOSFODNN7EXAMPLE'"]));
  assert.equal(f.length >= 1, true);
  assert.match(f[0].reason, /AWS/i);
});

test("flags a private key header", () => {
  const f = scanStagedDiff(diff(["-----BEGIN RSA PRIVATE KEY-----"]));
  assert.equal(f.length >= 1, true);
  assert.match(f[0].reason, /private key/i);
});

test("flags an assigned secret/token/password literal", () => {
  assert.equal(scanStagedDiff(diff(['api_key = "s3cr3tlongvalue123"'])).length >= 1, true);
  assert.equal(scanStagedDiff(diff(['password: "hunter2hunter2"'])).length >= 1, true);
  assert.equal(scanStagedDiff(diff(['ACCESS_TOKEN="ghp_abcdefghijklmnop1234"'])).length >= 1, true);
});

test("ignores clean added lines and removed lines", () => {
  assert.deepEqual(scanStagedDiff(diff(["const total = a + b;", "// just a comment"])), []);
  // removed/context lines (not starting with '+') are never scanned
  assert.deepEqual(scanStagedDiff("-api_key = \"s3cr3tlongvalue123\"\n const ok = 1"), []);
});

test("ignores a short/placeholder value", () => {
  assert.deepEqual(scanStagedDiff(diff(['api_key = "<your-key>"', 'token = ""'])), []);
});
