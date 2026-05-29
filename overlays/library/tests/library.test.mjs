// Unit tests for publish-readiness analysis — pure function, no git/npm needed.
// Run: node --test overlays/library/tests/library.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePublishReadiness } from "../.claude/hooks/pre-publish-check.mjs";

const CHANGELOG_WITH_130 = `# Changelog

## [Unreleased]

## [1.3.0] - 2026-05-29
### Added
- a thing
`;

const CHANGELOG_EMPTY_UNRELEASED = `# Changelog

## [Unreleased]

## [1.2.3] - 2026-01-01
### Added
- old
`;

test("flags when version is not bumped past the latest tag (v-prefix normalized)", () => {
  const f = analyzePublishReadiness({ version: "1.2.3", latestTag: "v1.2.3", changelogText: CHANGELOG_WITH_130 });
  assert.equal(f.some((x) => /not bumped|already released/i.test(x)), true);
});

test("flags when there is no changelog entry for the version", () => {
  const f = analyzePublishReadiness({ version: "1.3.0", latestTag: "v1.2.3", changelogText: CHANGELOG_EMPTY_UNRELEASED });
  assert.equal(f.some((x) => /changelog/i.test(x)), true);
});

test("clean when version is bumped and changelog has the entry", () => {
  const f = analyzePublishReadiness({ version: "1.3.0", latestTag: "v1.2.3", changelogText: CHANGELOG_WITH_130 });
  assert.deepEqual(f, []);
});

test("clean on first release (no tags yet) with an Unreleased entry", () => {
  const f = analyzePublishReadiness({ version: "0.1.0", latestTag: null, changelogText: "# Changelog\n\n## [Unreleased]\n### Added\n- initial\n" });
  assert.deepEqual(f, []);
});

test("v-prefix on version is normalized too", () => {
  const f = analyzePublishReadiness({ version: "v1.2.3", latestTag: "1.2.3", changelogText: CHANGELOG_WITH_130 });
  assert.equal(f.some((x) => /not bumped|already released/i.test(x)), true);
});
