// Unit tests for the production-danger detector — pure function, no env needed.
// Run: node --test overlays/automation/tests/automation.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { isProdDangerous } from "../.claude/hooks/block-prod.mjs";

test("flags infra destroy/apply against prod", () => {
  assert.equal(isProdDangerous("terraform destroy").length >= 1, true);
  assert.equal(isProdDangerous("terraform apply -auto-approve").length >= 1, true);
  assert.equal(isProdDangerous("kubectl delete deploy api -n production").length >= 1, true);
  assert.equal(isProdDangerous("kubectl rollout restart deploy/api --namespace prod").length >= 1, true);
});

test("flags deploy/publish to production", () => {
  assert.equal(isProdDangerous("npm run deploy -- --env production").length >= 1, true);
  assert.equal(isProdDangerous("./deploy.sh --prod").length >= 1, true);
});

test("flags destructive SQL", () => {
  assert.equal(isProdDangerous("psql -c 'DROP TABLE users'").length >= 1, true);
  assert.equal(isProdDangerous('mysql -e "TRUNCATE TABLE orders"').length >= 1, true);
});

test("ignores safe / read-only commands", () => {
  assert.deepEqual(isProdDangerous("terraform plan"), []);
  assert.deepEqual(isProdDangerous("kubectl get pods -n prod"), []);
  assert.deepEqual(isProdDangerous("npm test"), []);
  assert.deepEqual(isProdDangerous("git status"), []);
});

test("honors extra patterns from config", () => {
  const extra = ["heroku\\s+pg:reset"];
  assert.equal(isProdDangerous("heroku pg:reset DATABASE", extra).length >= 1, true);
  assert.deepEqual(isProdDangerous("heroku pg:reset DATABASE"), []); // not flagged without the extra pattern
});
