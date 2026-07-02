# Stack adapter — Content Engine (carrosséis / conteúdo em escala)

Padrão de automação para um motor de conteúdo (ex.: Thor US: carrosséis gerados por IA, postados em escala). Encaixa no overlay `automation` (orchestrator + artifact pattern + constitution).

## Pipeline (loop fechado)
`capturar refs → gerar (texto) → renderizar (imagem/vídeo) → aprovar → postar → medir → winner → realimentar`
- **Texto**: comando `/carrossel` (persona/assinatura + few-shot de referências).
- **Imagem/vídeo**: passo de render (ex.: GPT/refs curadas + processamento → Storage).
- **Aprovação/cockpit**: fila de revisão antes de postar (ex.: `/content`).
- **Postagem**: manual/orquestrada via Parque (ver `device-distribution.md`).
- **Medição**: métricas por post → escolher winner → realimentar o few-shot.

## Peças neste overlay
- `/carrossel` (`.claude/commands/carrossel.md`) — **instância da Albor (Thor US)**, referência: acoplada a `content/thor-us/*` do repo Albor. Ao reusar noutro projeto, genericize os caminhos de persona/refs.
- `orchestrator` — decompõe geração em lotes; escreve artefatos em `runs/` (não estoura contexto).
- Skills de custo: `cost-aware-llm-pipeline` (global) para orçamento de geração (texto+imagem).

## MCP úteis (mcp.example.json)
- `posthog` (analytics — winners/performance), `n8n` (orquestração de postagem/coleta). Read-only quando possível.

## Guardrails (constitution.md)
- Dry-run antes de postar em produção; nada de postar sem aprovação; registrar `runs/<id>` para auditoria.
- Segredos (tokens de plataforma/gateway) só em env, nunca no repo.

## Debug/qualidade para /review
- Prompt/persona hardcoded que deveria vir de config; ausência de rótulo de origem no asset; falta de idempotência no reprocessamento de um lote.
