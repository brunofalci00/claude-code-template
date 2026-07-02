import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const P = resolve(dirname(fileURLToPath(import.meta.url)), "..", "overlays", "product", ".claude");

test("F1: mobile skills vendored into the product overlay", () => {
  const skills = [
    "swiftui-patterns", "swift-concurrency-6-2", "swift-actor-persistence", "swift-protocol-di-testing",
    "liquid-glass-design", "foundation-models-on-device", "ios-icon-gen",
    "kotlin-patterns", "kotlin-coroutines-flows", "kotlin-testing", "android-clean-architecture",
  ];
  for (const s of skills) assert.ok(existsSync(join(P, "skills", s, "SKILL.md")), `missing skill ${s}`);
});

test("F1: mobile review commands exist and dispatch the language reviewers", () => {
  for (const [cmd, agent] of [["review-swift", "swift-reviewer"], ["review-kotlin", "kotlin-reviewer"]]) {
    const p = join(P, "commands", `${cmd}.md`);
    assert.ok(existsSync(p), `missing command ${cmd}`);
    assert.match(readFileSync(p, "utf8"), new RegExp(agent), `${cmd} should dispatch ${agent}`);
  }
});
