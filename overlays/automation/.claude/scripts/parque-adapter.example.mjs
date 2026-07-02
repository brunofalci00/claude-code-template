// parque-adapter.example.mjs — STUB do adapter do Parque (contrato em PARQUE.md).
// Copie para parque-adapter.mjs e implemente com a API do seu provedor (duoplus/geelark, proxy).
// O stub retorna dados mock + respeita dryRun, pra os comandos/testes rodarem antes da fiação real.

/** @returns {Promise<Array<{id:string,provider:string,status:string,proxy:string,account:string}>>} */
export async function listDevices(_filter) {
  // TODO: substituir por chamada real (API do provedor OU SELECT no seu schema de distribuição).
  return [
    { id: "phone-001", provider: "geelark", status: "online", proxy: "alive", account: "active" },
  ];
}

/** @returns {Promise<Array<{device:string,proxy:string,account:string,status:string,action:string}>>} */
export async function deviceHealth(filter) {
  const rows = await listDevices(filter);
  return rows.map((d) => ({
    device: d.id,
    proxy: d.proxy,
    account: d.account,
    status: d.status === "online" && d.proxy === "alive" && d.account === "active" ? "ok" : "attention",
    action: d.status === "online" ? "none" : "reprovision",
  }));
}

/** @returns {Promise<{deviceId:string,ok:boolean,ref:string}>} */
export async function deployToDevice(deviceId, payload, { dryRun = true } = {}) {
  if (dryRun) return { deviceId, ok: true, ref: `dry-run:${deviceId}` };
  // TODO: postar de verdade via API do provedor; idempotência por (device, batch); backoff em rate-limit.
  throw new Error("deployToDevice: implemente o adapter real (PARQUE.md) antes de postar em produção.");
}

export default { listDevices, deviceHealth, deployToDevice };
