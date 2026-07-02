# Vault — perfis de convenção (PARA vs Domínio)

O overlay `vault` **não impõe** uma estrutura: taxonomia e frontmatter obrigatório vêm do `vault-manifest.json` (`content_roots` + `frontmatter_required.global`). O hook `validate-note.mjs` e o `vault-session-start.mjs` leem esse arquivo — então trocar o profile muda tudo, sem editar código.

## Perfil PADRÃO — PARA (genérico)
`vault-manifest.json` (default): `projects/areas/resources/archive/brain` + frontmatter `[title, date, tags]`. Bom para começar do zero.

## Perfil DOMÍNIO/PT-BR (ex.: Albor)
`vault-manifest.domain.example.json`: taxonomia por domínio (`Planejamento/Produtos/Roadmap/Auditoria/decisions/reference`) + frontmatter `[tipo, status, atualizado]` + wikilink. Espelha a convenção do vault da Albor (não PARA).

### Como trocar
1. `cp vault-manifest.domain.example.json vault-manifest.json` (ou copie os campos que quiser).
2. Ajuste `content_roots` à sua taxonomia real e `frontmatter_required.global` à sua convenção.
3. Ajuste os `templates/` e o `CLAUDE.vault.md` se a linguagem das seções mudar.

> ⚠️ **Revisão A3**: o overlay v1 assumia PARA + `[title,date,tags]`. Se o seu vault usa outra taxonomia/frontmatter (caso Albor), use o perfil domínio — senão o validador avisa em notas válidas e a estrutura não bate. Migre convenções, não imponha PARA.
