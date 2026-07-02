# Stack adapter — Distribuição / Parque (cloud phones + proxies)

Orquestração de postagem em escala numa frota de aparelhos (o "Parque"): geração de conteúdo → postagem manual/orquestrada por muitas contas, cada uma isolada. Encaixa no overlay `automation` (orchestrator + artifact + constitution + block-prod).

> ⚠️ **Skeleton (F4).** Os comandos/patterns aqui assumem APIs de provedor de cloud phone/proxy que **você precisa fiar** (duoplus/geelark, proxycheap/iproyal) e o seu schema de distribuição. Marque o que é real vs. a wirar antes de rodar em produção.

## Modelo
- **1 phone = 1 proxy = 1 conta** (isolamento; violar isso = risco de ban em cascata).
- Schema (ex.): `cloud_phones`, `proxies`, `marketing_accounts` (mapeamento + estado).
- Provedores: cloud phone (duoplus/geelark), proxy (proxycheap/iproyal). Tokens só em env.

## Orquestração (padrão)
- `orchestrator` decompõe o lote em **um worker por device**; cada worker escreve `runs/<id>` (artifact pattern → não estoura contexto).
- **Dry-run primeiro** (constitution): planejar a distribuição sem postar; postagem real exige aprovação explícita (`block-prod` protege ações destrutivas/prod headless).
- Coletar resultados por device → candidatos a winner → realimentar o `content-engine`.

## Comandos
- `/deploy-mobile <lote>` — orquestra o deploy/postagem na frota (dry-run por default).
- `/check-device-health` — read-only: phones online, proxies vivos, contas não flagged, mapeamento 1:1:1.

## MCP úteis (mcp.example.json)
- `n8n` (orquestração/coleta), `postgres-readonly` (ler o schema de distribuição), `posthog` (performance/winners). Read-only sempre que possível.

## Guardrails
- Nunca postar sem aprovação; auditar cada corrida em `runs/`; nada de credencial de provedor no repo.
- `block-prod.patterns.json`: estenda com os comandos/endpoints de postagem em massa que devem exigir aprovação.

## Debug/qualidade para /review
- Worker sem idempotência (repostar ao reprocessar um lote); mapeamento 1:1:1 quebrado; token de provedor hardcoded; ausência de backoff em rate-limit do provedor.
