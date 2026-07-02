# 5. Vendorização curada do ecc (não plugin, não bulk)

- Status: Accepted
- Date: 2026-07-02
- Deciders: Bruno

## Context
O [affaan-m/ecc](https://github.com/affaan-m/ECC) (MIT) tem 67 agents / 277 skills / 92 comandos / ~22 rule packs. Instalar o plugin inteiro auto-carrega ~15+ hooks (SessionStart próprio, gateguard, config-protection, bash dispatcher) que colidem com o spine, e infla o menu com centenas de itens. Precisamos só do que casa com a stack (mobile/web/ops).

## Decision
**Vendorizar um subconjunto curado**, não instalar o plugin.
- Seleção declarada em `config/ecc-curation.manifest.json` (fonte da verdade).
- `bin/sync-ecc.mjs` copia **verbatim** do clone do ecc pros destinos (global/overlay), best-effort, reportando MISSING; regenera o ledger em `docs/CURATION.md` com o commit de origem.
- Verbatim = re-sync limpo (sem diff espúrio); proveniência centralizada no ledger, não injetada por arquivo.
- **Nenhum** hook do ecc é adotado (o spine é protegido; ver ADR-0003).
- Atribuição MIT em `THIRD_PARTY.md`.

## Consequences
- (+) Token-lean e sob controle; atualização por re-sync quando o ecc evoluir.
- (+) Sem empilhar métodos de instalação (regra do próprio ecc): global via `install-global`, overlays via scaffold; nunca `/plugin install ecc`.
- (−) Não acompanha o ecc automaticamente (precisa re-sync manual) — aceitável e explícito no manifesto.
