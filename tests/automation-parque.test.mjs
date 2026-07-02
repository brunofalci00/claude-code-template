import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const A = join(ROOT, "overlays", "automation");

test("F4 wiring: schema + contrato + stub adapter existem", () => {
  assert.ok(existsSync(join(A, "distribution.schema.sql")), "schema ausente");
  assert.ok(existsSync(join(A, "PARQUE.md")), "PARQUE.md (contrato) ausente");
  assert.ok(existsSync(join(A, ".claude", "scripts", "parque-adapter.example.mjs")), "stub adapter ausente");
});

test("F4 wiring: o stub cumpre o contrato (listDevices/deviceHealth/deployToDevice) e respeita dryRun", async () => {
  const mod = await import(pathToFileURL(join(A, ".claude", "scripts", "parque-adapter.example.mjs")).href);
  for (const fn of ["listDevices", "deviceHealth", "deployToDevice"]) assert.equal(typeof mod[fn], "function", `falta ${fn}`);
  const devices = await mod.listDevices();
  assert.ok(Array.isArray(devices) && devices.length > 0, "listDevices deve retornar devices");
  const health = await mod.deviceHealth();
  assert.ok(health[0].status, "deviceHealth deve ter status");
  const dry = await mod.deployToDevice("phone-001", {}, { dryRun: true });
  assert.ok(dry.ref.startsWith("dry-run:"), "deployToDevice dryRun deve só planejar");
  await assert.rejects(() => mod.deployToDevice("phone-001", {}, { dryRun: false }), /implemente o adapter real/);
});
