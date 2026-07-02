---
description: Gera um lote de carrosséis Thor US (persona clean/dark) no formato do `lumen content import-md`
argument-hint: <clean|dark> <quantidade>
allowed-tools: Read, Write
---

Você é o **motor de texto** do conteúdo Thor US (roda na assinatura Claude, $0 de API — ver plano do Content Engine). Gera carrosséis "disfarçados" pra TikTok US.

## Argumentos
`$ARGUMENTS` → primeira palavra = persona (`clean` ou `dark`), segunda = quantidade (default 10).

## Passos
1. **Lê a persona completa** do arquivo correspondente (fonte de verdade — não improvise a voz):
   - `clean` → `content/thor-us/agents/carrossel-clean-us.ts`
   - `dark` → `content/thor-us/agents/carrossel-dark-us.ts`
2. **Few-shot enxuto:** lê só os **primeiros ~3 exemplos** do lote correspondente pra calibrar formato/voz (NÃO leia os 30 — economia de contexto):
   - `clean` → `content/thor-us/lotes/carrosseis-femininos-lote-thor-us.md`
   - `dark` → `content/thor-us/lotes/carrosseis-masculinos-lote-thor-us.md`
   - *(Quando existir, prefira um arquivo de winners US validados — essa é a base que vamos rechear.)*
3. **Gera N carrosséis** seguindo as travas da persona: **recriar, não traduzir** · voz US nativa · 6–7 slides · Thor disfarçado em **1** slide (casado com tema money/controle/metas) · **zero CTA** · **US only** ($, paycheck, savings — nunca R$/Pix/BR) · 1 tema por carrossel · varie os temas e as Thor lines no lote.
4. **Escreve** o lote em `content/thor-us/lotes/gen-<persona>-<n>.md` no formato EXATO abaixo.
5. **Reporta** o caminho do arquivo + o comando de import.

## Formato de saída (OBRIGATÓRIO — o parser do `import-md` depende dele)
- Blocos separados por uma linha `---`.
- Cada bloco, nesta ordem:

```
## N. <tema curto do carrossel>
COVER: <hook da capa>
2: <texto do slide 2>
3: <texto do slide 3>
4: <texto do slide 4>
5: <texto do slide 5>
6: <texto do slide 6>
CAPTION: <legenda, sem CTA>
> Thor: slide <número do slide onde o Thor foi tecido>
IMAGENS:
- <prompt de imagem da CAPA — foto real aesthetic, look iPhone>
- <prompt de imagem do slide 2>
- <prompt de imagem do slide 3>
- <prompt de imagem do slide 4>
- <prompt de imagem do slide 5>
- <prompt de imagem do slide 6>
```

### Regras do formato (não quebrar)
- Slides numerados começam em `2:` (a capa é o slide 1, vem em `COVER:`). Use só `2:`..`7:`.
- O bloco `IMAGENS:` usa **bullets `- `** (nunca `N:`) — um prompt por linha, **a capa primeiro**, na mesma ordem dos slides. Prompts de imagem em **inglês**, descrevendo cena/objeto real e estética (ex.: `young woman journaling at a sunny cafe, candid, soft light`). NÃO descreva texto na imagem (o texto é digitado na hora, anti-ban).
- A linha `> Thor: slide N` é opcional (marca em qual slide o Thor foi tecido → vira `learnings`).
- Título (`## N. tema`) único por carrossel no lote.

## Depois de escrever
Diga ao operador:
> Lote em `content/thor-us/lotes/gen-<persona>-<n>.md`. Importe com:
> `lumen content import-md content/thor-us/lotes/gen-<persona>-<n>.md --product thor --channel tiktok`
> (entra como rascunho `writing` → aprove a copy no /content → `lumen content render`).
