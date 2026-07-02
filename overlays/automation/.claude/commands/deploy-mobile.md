---
description: Orquestra deploy/postagem de um lote na frota de devices (Parque) — dry-run primeiro
argument-hint: "<batch-id ou ref de conteúdo>"
allowed-tools: Read, Grep, Glob, Bash(git status:*)
---
# Deploy na frota (Parque)

⚠️ **Skeleton** — fie às APIs do seu provedor de cloud phone/proxy e ao seu schema de distribuição antes do uso real. Headless-safe.

1. Resolva o lote/conteúdo (`$ARGUMENTS`) e os devices-alvo (regra **1 phone = 1 proxy = 1 conta**).
2. Dispatch do **orchestrator**: um worker por device; cada worker registra em `runs/<id>` (artifact pattern).
3. **DRY-RUN por default** (só planeja). Postagem real exige **aprovação explícita** (constitution / `block-prod`).
4. Colete resultados por device; reporte sucessos/falhas + candidatos a winner (realimenta `content-engine`).

Regras: nunca postar sem aprovação; backoff em rate-limit; segredos do provedor só em env. Ver stack `device-distribution.md`.
