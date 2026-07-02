---
description: Auditar a prontidão de um site para ser citado/recomendado por IA (AEO/GEO)
---

# /audit-ia — Auditoria de prontidão para IA

Audite o projeto **atual** quanto à capacidade de ser **citado/recomendado por assistentes de IA** (ChatGPT, Perplexity, Google AI Overviews, Gemini, Claude) e buscadores. Este comando é self-contained: todo o conhecimento necessário está abaixo. Funciona em qualquer projeto.

## Princípio honesto (leia primeiro)

Ser recomendado por IA **não** vem de um "arquivo mágico". O `llms.txt` tem efeito ~zero em citações hoje (estudo SE Ranking com 300k domínios; Google nega uso via Mueller/Illyes). O que move o ponteiro, em ordem: **estar indexado → ser rastreável/extraível → schema → autoridade → presença em terceiros**. Audite e priorize nessa ordem. **Nunca marque como OK um item que você não conseguiu verificar** — se não dá para confirmar pelo código, é "manual".

## Entrada (`$ARGUMENTS`)

- Pode conter a **URL de produção** (ex.: `https://exemplo.com`) → habilita as checagens ao vivo (Passo 3).
- Pode conter um **foco** (ex.: "só schema", "página /precos").
- Se nada for passado: faça a auditoria estática completa e tente **detectar a URL** no código (variáveis de ambiente, `sitemap`, `metadataBase`, README).

## Passo 1 — Detectar stack e mapear arquivos

Identifique o framework e localize os artefatos:
- **Next.js**: `app/robots.ts` ou `public/robots.txt`, `app/sitemap.ts`, `app/layout.tsx` (metadata + JSON-LD), `public/llms.txt`.
- **Astro/Starlight**, **Vite/React (SPA)**, **HTML estático**, **WordPress**, etc.
- Greps úteis: `application/ld+json`, `schema.org`, `robots`, `sitemap`, `llms`, `generateMetadata`.

Anote: renderização (SSR/SSG vs CSR), onde fica o `<head>`, e 1-2 páginas-chave para amostrar conteúdo.

## Passo 2 — Auditoria estática (SEMPRE)

Para cada item code-verificável, defina status (✅ OK / ⚠️ atenção / ❌ falha) com **evidência (`file:line`)**:

1. **Render sem JS** — crawlers de IA não executam JavaScript. SSR/SSG = ✅; SPA client-only = ❌.
2. **Robots** — liste os user-agents tratados. Bots de **busca** que devem estar liberados para citação: `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Bingbot`. Bots de **treino** (`GPTBot`, `ClaudeBot`, `CCBot`) podem ser bloqueados (decisão defensável, não é erro). ⚠️ se um bot de **busca** estiver bloqueado.
3. **Schema JSON-LD** — quais `@type` existem (Organization/LocalBusiness, Service, FAQPage, Article com autor, BreadcrumbList)? ❌ se ausente; ⚠️ se faltam FAQPage/Article onde caberiam.
4. **Conteúdo extraível** — em 1-2 páginas: resposta direta no início; seções como passagens auto-contidas (50-150 palavras); hierarquia H1>H2>H3 sem pular níveis; tabelas para comparação; bloco de FAQ.
5. **Sitemap + RSS** — existe, parece atualizado, e está referenciado no robots?
6. **Meta tags** — title (≤60), description (150-160), canonical, Open Graph.
7. **llms.txt** — existe? estrutura segue a spec (H1 = nome, blockquote, H2 com links)? **Baixa prioridade — não superestime.**

## Passo 3 — Auditoria live (se houver URL e online)

Via WebFetch, baixe e compare com o repo (produção pode divergir do código):
- `{url}/robots.txt` — confirme o que está realmente publicado.
- `{url}/sitemap.xml` — responde? quantas URLs?
- `{url}/llms.txt` — existe em produção?

Sem URL ou sem rede: pule e registre "não verificado (live)".

## Passo 4 — Itens que exigem verificação externa (CHECKLIST MANUAL)

Não dá para confirmar pelo código. Liste como ações manuais com status **"manual"**:
- **Indexação real** (Google Search Console: quantas páginas indexadas). **É o item nº 1 de impacto** — sem indexação, nenhuma IA cita.
- **Google Business Profile** (se negócio local): perfil completo/verificado, reviews, NAP consistente.
- **Presença em terceiros**: ~85% das menções de marca em IA vêm de **fora** do site (diretórios, reviews, imprensa, LinkedIn, YouTube, Reddit).
- **Autoridade/frescor**: backlinks, menções de marca, conteúdo atualizado.

## Passo 5 — Relatório

Entregue:
- **Score 0-100**, ponderado por impacto (indexação/render/schema/conteúdo pesam mais que sitemap/meta; llms.txt pesa pouco).
- **Tabela** por item: `Item | Status | Evidência | Ação`.
- **Ações priorizadas** — a ordem **é** a prioridade:
  1. Indexação · 2. Render sem JS · 3. Robots (liberar bots de busca) · 4. Schema · 5. Conteúdo extraível · 6. Autoridade/frescor · 7. Presença em terceiros · 8. Google Business Profile · 9. Sitemap/RSS · 10. llms.txt.
- Para cada ação: **o quê**, **onde** (`file:line` quando código) e **esforço** (baixo/médio/alto).

## Passo 6 — Salvar (opcional)

Pergunte se deve salvar o relatório. Se sim: `./audit-ia-<YYYY-MM-DD>.md` na raiz (ou em `docs/` se a pasta existir). Não grave sem confirmação.

## Referências (evidência)

- **Princeton GEO** (KDD 2024): citar fontes/estatísticas/quotes = +30-40% de visibilidade; keyword stuffing = -10%.
- **Conteúdo extraível**: resposta-first, passagens de 50-150 palavras, headings limpos, tabelas, FAQ.
- **llms.txt sem efeito comprovado**: SE Ranking (300k domínios); Google (Mueller/Illyes) nega uso.
- **~85% das menções de marca em IA** vêm de fontes de terceiros, não do site próprio.

$ARGUMENTS
