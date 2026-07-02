# Parque — contrato de fiação (provider adapter)

Os comandos `/deploy-mobile` e `/check-device-health` são **provider-agnósticos**: falam com um **adapter** que você implementa para o seu provedor (duoplus/geelark, proxycheap/iproyal). Assim a lógica de orquestração não muda quando o provedor muda.

## Contrato (`parque-adapter`)
Implemente um módulo que exporte estas funções (ver stub em `.claude/scripts/parque-adapter.example.mjs`):

| Função | Assinatura | Retorno |
|---|---|---|
| `listDevices(filter?)` | `(filter?) => Promise<Device[]>` | `Device { id, provider, status, proxy, account }` |
| `deviceHealth(filter?)` | `(filter?) => Promise<HealthRow[]>` | `{ device, proxy, account, status, action }` |
| `deployToDevice(deviceId, payload, { dryRun })` | `(...) => Promise<Result>` | `{ deviceId, ok, ref }` (dryRun ⇒ só plano) |

Regras do contrato:
- **Idempotência**: reprocessar o mesmo lote não deve repostar (use uma chave de idempotência por (device, batch)).
- **1:1:1**: `listDevices` deve expor phone↔proxy↔account; `deviceHealth` sinaliza violação.
- **Segurança**: tokens do provedor só via env; `deployToDevice` respeita `dryRun` (default true nos comandos).
- **Backoff**: trate rate-limit do provedor com retry exponencial.

## Passos pra fiar
1. Copie `distribution.schema.sql` e alinhe com o seu schema real (`cloud_phones`, `proxies`, `marketing_accounts`).
2. Implemente `parque-adapter.mjs` a partir do `.example.mjs`, chamando a API do seu provedor.
3. Configure o MCP `postgres-readonly` (ler estado) e, se usar, `n8n`/`posthog` (ver `mcp.example.json`).
4. Estenda `.claude/block-prod.patterns.json` com os endpoints de postagem em massa (exigir aprovação).

Padrão de orquestração e guardrails: ver `stacks/device-distribution.md`.
