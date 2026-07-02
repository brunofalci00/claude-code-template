---
description: Checa a saúde da frota (Parque) — phones online, proxies vivos, contas não flagged, mapeamento 1:1:1
argument-hint: "[filtro de device ou conta]"
allowed-tools: Read, Grep, Glob
---
# Saúde da frota (Parque)

⚠️ **Skeleton** — fie ao seu schema de distribuição (`cloud_phones`, `proxies`, `marketing_accounts`) ou às APIs do provedor.

1. Liste devices/proxies/contas (do schema via `postgres-readonly` ou API do provedor).
2. Sinalize: phone offline, proxy morto/vazando, conta shadowban/flagged, violação do mapeamento **1:1:1**.
3. **Read-only** — reporte uma tabela (`device | proxy | conta | status | ação`). Não altera nada.

Ver stack `device-distribution.md`.
