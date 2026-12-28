# 22 · Editor visual da página Parceiros

# Estado

Status: COMPLETED

---

## Objectivo

Permitir editar no editor visual os textos e imagens da página `/parceiros` (hero e cartões de parceiros), seguindo o padrão já usado em Início, Serviços e Sobre.

## O que foi feito

### Frontend
- `app/parceiros/page.tsx` convertido para Server Component: lê `searchParams.editar` e carrega conteúdo publicado com `fetchPaginaPublicada('parceiros')`.
- `app/components/parceirosComponents/ParceirosPageClient.tsx`: novo cliente com `ContentProvider` (`pagina="parceiros"`).
- `app/components/parceirosComponents/ParceirosHero.tsx`: hero separado com `EditableText` para `pages.partners.heroLabel/title/subtitle`, tamanhos P/M/G no título e subtítulo, imagem/vídeo editáveis (`pages.partners.heroImage` / `pages.partners.heroVideo`), placeholder quando a imagem é apagada, vídeo desligado ao trocar/apagar imagem e sem vídeo em modo embutido. Gradiente e bloco de texto com `pointer-events-none` no modo de edição para não tapar os cliques.
- `app/components/parceirosComponents/ParceirosGrid.tsx`: grelha separada. Em modo de edição os cartões não são links, mostra todos os parceiros sem paginação e sem animações `fade-up-soft`. Logótipo editável com `seleccionarImagemRegisto('parceiros', slug, 'logo', ...)`; texto editável com `seleccionarTextoRegisto` (nome, categoria, categoriaEn, descricao, descricaoEn). O cartão mostra alterações pendentes (`obterImagemRegisto` / `obterCampoRegisto`). Logótipo apagado mostra placeholder; nunca passa `src` vazio ao `next/image`.
- `app/lib/LanguageContext.tsx`: adicionados `pages.partners.heroLabel`, `heroTitle`, `heroSubtitle`, `heroImageAlt` (tipo + PT + EN), mantendo os textos actuais.
- `app/components/editor/EditorOverlay.tsx`: `pages.partners.heroImage` e `pages.partners.heroVideo` incluídos nas condições `eHero`/`eVideo` (modal trata vídeo como vídeo e aplica lógica de desligar vídeo ao alterar imagem do hero).
- `app/components/editor/editor-labels.ts`: etiquetas dos novos campos no formato "Parceiros › Hero › ...".
- `app/cpn/(painel)/editor/page.tsx`: adicionada a página Parceiros ao selector; selector com overflow horizontal oculto para não partir em ecrãs estreitos (390 px).
- `app/components/editor/EditableText.tsx`: suporte a prop `style` (necessário para manter `animationDelay` no hero público sem quebrar o editor).

### API (`grafica-viva-api`)
- `src/conteudos/paginas-editor.service.ts`: adicionada página `parceiros` com IDs de texto (`pages.partners.heroLabel/title/subtitle/heroImageAlt` + campos de rodapé) e IDs de imagem (`pages.partners.heroImage`, `pages.partners.heroVideo`).
- Confirmado: patches de parceiros já aceitavam `nome`, `categoria`, `categoriaEn`, `descricao`, `descricaoEn` e `logo` vazio (`''`/`null`) na validação de `validarCamposRegisto`. DTO de parceiro (`ParceiroDto`) aceita `logo` como string (sem mínimo), compatível com logo vazio.

## Fora do âmbito (não alterado)
- `/parceiros/[slug]`
- Navbar
- Criar/apagar parceiros
- Aspecto público da página

## Nota / pendência reportada
- Textos do Footer publicados numa página não aparecem nas outras: cada página carrega apenas o seu próprio registo publicado (`PaginaEdicao` por página). Como os campos `footer.*` são guardados no rascunho/publicado da página editada, a publicação na Home não actualiza o footer nas páginas Serviços/Sobre/Parceiros (e vice-versa). Não foi corrigido, conforme pedido.

## Testes

### Executados
- `npx tsc --noEmit` (frontend): OK.
- `npm run lint` (frontend): sem erros novos nos ficheiros alterados; o projecto mantém erros/warnings pré-existentes noutros ficheiros.
- `npm run build` (frontend): OK (`/parceiros` gerada como rota dinâmica).
- `npx tsc --noEmit -p tsconfig.json` (API): falha apenas em scripts de seed pré-existentes (`prisma/seed-*.ts`); sem erros em `src/`.

### Por testar manualmente (browser)
- Editar o título do hero em PT e EN, guardar rascunho, recarregar editor e confirmar que o rascunho mantém.
- Trocar imagem do hero e vídeo do hero.
- Editar logótipo e texto de um parceiro (nome/categoria/descrição PT/EN) e confirmar que o cartão mostra alterações pendentes.
- Publicar e confirmar que o site público só muda depois de publicar.
- Testar a 1366 px e 390 px (incluindo barra do editor com 4 páginas).

## Ficheiros alterados

### Frontend (grafica_viva_front_end)
- `app/parceiros/page.tsx`
- `app/components/parceirosComponents/ParceirosPageClient.tsx` (novo)
- `app/components/parceirosComponents/ParceirosHero.tsx` (novo)
- `app/components/parceirosComponents/ParceirosGrid.tsx` (novo)
- `app/lib/LanguageContext.tsx`
- `app/components/editor/EditorOverlay.tsx`
- `app/components/editor/editor-labels.ts`
- `app/components/editor/EditableText.tsx`
- `app/cpn/(painel)/editor/page.tsx`
- `docs/22-editor-parceiros.md` (novo)

### API (grafica-viva-api)
- `src/conteudos/paginas-editor.service.ts`

---

## Extensão: detalhe do parceiro (`/parceiros/[slug]`)

### O que foi feito

#### Frontend
- `app/parceiros/[slug]/page.tsx`: mantém `generateMetadata`; lê `searchParams.editar` e carrega conteúdo publicado com `fetchPaginaPublicada('parceiros-detalhe')`.
- `app/parceiros/[slug]/PartnerDetailClient.tsx`: envolvido em `ContentProvider` (`pagina="parceiros-detalhe"`). Estado "não encontrado" mantém-se sem editor.
- Textos fixos movidos para `pages.partnerDetail` no `LanguageContext` (tipo/PT/EN): `about`, `contacts`, `info`, `email`, `phone`, `website`, editáveis com `EditableText`.
- Registo do parceiro (com alterações pendentes visíveis):
  - Nome, categoria e descrição (PT/EN): botão "Editar nome e descrição" / "Editar texto do parceiro" abre `seleccionarTextoRegisto`.
  - `url`, `contactEmail`, `contactPhone`: botão "Editar contactos" abre o mesmo modal de registo.
  - Logótipo: `seleccionarImagemRegisto` (área clicável no hero). Logótipo apagado mostra placeholder. Sem vídeo em modo embutido.
- Vídeo do hero: `pages.partnerDetail.heroVideo` (comum a todos os parceiros), incluído na condição `eVideo` do `EditorOverlay`; modal mostra nota "Este vídeo é comum a todos os parceiros".
- `app/cpn/(painel)/editor/page.tsx`: com "Parceiros" activo mostra um select ("Listagem" ou parceiro publicado via `GET /api/v1/conteudos/parceiros`). Listagem usa `parceiros`; detalhe usa `parceiros-detalhe` com caminho `/parceiros/{slug}`. Ao trocar parceiro/página, o editor tenta guardar alterações pendentes antes de mudar.
- `app/components/editor/EditorOverlay.tsx`: adicionadas etiquetas de campos de registo `url` (Site), `contactEmail` (Email), `contactPhone` (Telefone); `pages.partnerDetail.heroVideo` tratado como vídeo.
- `app/components/editor/editor-labels.ts`: etiquetas dos campos de `pages.partnerDetail.*`.

#### API
- `src/conteudos/paginas-editor.service.ts`: adicionada página `parceiros-detalhe` com IDs de texto fixos e `pages.partnerDetail.heroVideo`.
- Validação de patches de parceiros reforçada: `url` deve ser http/https válido; `contactEmail` deve ser email válido; `contactPhone` deve ter formato válido; `nome` e `descricao` (PT) não podem ficar vazios. Erros devolvidos com mensagem clara (400).
- Ao publicar, patches de registo do mesmo tipo/id/campos publicados são removidos dos rascunhos das outras páginas e a versão dessas páginas é incrementada (evita que valor antigo sobrescreva o novo).

### Testes executados
- `npx tsc --noEmit` (frontend): OK.
- `npm run lint` (frontend): sem erros novos nos ficheiros alterados.
- `npm run build` (frontend): OK.
- `npx tsc --noEmit -p tsconfig.json` (API): sem erros em `src/` (apenas seeds pré-existentes).

### Por testar manualmente (browser)
- Editar texto, contactos e logótipo de um parceiro no detalhe; trocar de parceiro antes de publicar; publicar e confirmar no detalhe e na listagem.
- Tentar publicar um email inválido (deve mostrar erro claro no painel).
- Confirmar que editar o mesmo parceiro na listagem/detalhe não faz um valor antigo sobrescrever o novo após publicar.
- Testar a 1366 px e 390 px.
