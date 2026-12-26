# 21 · Editor visual de páginas (primeira entrega: Home)

# Estado

Status: IN_PROGRESS

---

## Como trabalhar

1. Lê `AGENTS.md`, este documento e o código actual antes de alterar. A versão local é a fonte de verdade: os textos por página podem já estar mais avançados do que o descrito aqui.
2. Avança etapa a etapa, pela ordem indicada. Testa cada uma (`npx tsc --noEmit`, `npm run lint`, `npm run build` e teste no browser) e regista o resultado no fim deste documento. Este bloco tem várias etapas e podes avançar entre elas sem parar, desde que os testes passem.
3. Se faltar uma decisão, pergunta em **escolha múltipla**, com a opção recomendada e sem textos longos.
4. Sem dependências novas (nada de Puck, Craft.js ou editores prontos). Usa React, Tailwind, GSAP já existente e Lucide.
5. Não dupliques componentes nem redesenhes o site. O editor mostra os componentes reais.
6. Se não tiveres acesso ao repositório `grafica-viva-api`, escreve a especificação da API em `docs/21-editor-visual-api.md` e avisa.

## Objectivo

Uma pessoa sem conhecimentos técnicos (ADMIN ou EDITOR) abre a Home no back-office, clica no que quer mudar, altera, vê o resultado e publica. Os formulários actuais em `/cpn/conteudos` continuam a existir.

## Âmbito

**Entra:** textos, botões (só o texto) e imagens da Home: Hero, Needs, About, Services, HowItWorks, WhyUs, Partners, Blog, FinalCta e Contact.

**Fica para depois:** outras páginas, Navbar, Footer, destinos dos links, reordenar ou criar secções, envio de vídeos, arrastar para redimensionar.

A arquitectura deve permitir juntar outra página apenas marcando os seus elementos.

---

## Arquitectura

### Editor

- Rota `/cpn/editor` dentro do painel, com entrada "Editar site" no menu.
- A página mostra a Home real num `iframe` (`/?editar=1`), com barra superior: nome da página, PC / Telemóvel, Português / English (idioma mostrado), estado ("Sem alterações", "Rascunho guardado", "Alterações por publicar"), **Guardar rascunho** e **Publicar**.
- Optimizado para PC. O modo Telemóvel apenas estreita o `iframe` para 390 px.
- Painel e `iframe` comunicam por `postMessage`, validando `origin`, `source` e o formato da mensagem. O site nunca vai buscar rascunhos sozinho: recebe-os do painel.
- Sem o painel como janela-mãe, `?editar=1` não faz nada.
- Confirma que os cabeçalhos do projecto permitem `iframe` apenas da mesma origem.

### Comportamento do site em modo de edição

Isto é obrigatório, caso contrário há elementos invisíveis ou impossíveis de clicar:

- Sem `Preloader` e sem `SplashCursor`.
- O Hero tem `opacity-0` com `data-hero-fade` e depende do Preloader para aparecer: forçar visível.
- Sem animações de entrada (`gsap.from` com ScrollTrigger), marquee de parceiros parado e sem parallax no Hero.
- Links, botões e galerias não navegam: clicar serve para editar.
- Overlays e gradientes não podem tapar o clique.
- Botão flutuante de admin escondido.

Fora do modo de edição, o site tem de ficar exactamente como está.

### Componentes de edição

Uma camada fina, usada nos componentes existentes:

- `EditableText`: recebe `id` e mantém a tag e as classes actuais (prop `as`).
- `EditableImage`: envolve `next/image` ou `MediaReveal` e trata o estado sem imagem.
- Um único `ContentProvider` que junta, por esta ordem: valor de origem, conteúdo publicado e rascunho recebido do painel.

No modo normal não podem acrescentar `div`s que alterem o layout.

Os ids seguem o caminho do dicionário em `LanguageContext.tsx`, por exemplo `home.hero.title` e `home.how.steps.0.title`. Para imagens: `home.hero.image`, `home.about.image`, `home.why.0.image`.

### Dados

Guardar apenas o que foi alterado; o resto continua a vir do código.

```ts
type CampoTexto = {
  pt?: string;
  en?: string;
  tamanho?: 'P' | 'M' | 'G';
  peso?: 'normal' | 'negrito';
  italico?: boolean;
};

type CampoImagem = {
  url?: string | null; // ausente: original; null: apagada
  altura?: 'P' | 'M' | 'G';
  largura?: 'P' | 'M' | 'G'; // só onde o layout permitir
  semVideo?: boolean;
};
```

### API (NestJS)

Verifica primeiro o que já existe e reutiliza autenticação, papéis, registo de actividade e o envio em `POST /api/v1/conteudos/imagens`.

- Ler e guardar o rascunho da página (ADMIN e EDITOR).
- Publicar e descartar rascunho (ADMIN e EDITOR).
- Ler o conteúdo publicado (público, só leitura).
- Validar no servidor: ids permitidos, tipos, comprimento máximo, valores dos estilos e origem dos URLs de imagem.
- Texto simples apenas, nunca HTML.
- Publicar é uma transacção e fica registado na actividade.
- Guardar com número de versão: se outra pessoa já alterou o rascunho, avisar em vez de substituir.

No site público, o conteúdo publicado é carregado no servidor, para não haver salto de textos. Se a API falhar ou demorar (o Render gratuito adormece), usa um tempo limite e mostra o conteúdo de origem. Depois de publicar, a alteração tem de aparecer ao recarregar a página.

---

## Experiência de utilização

- Ao passar o rato: contorno tracejado e etiqueta simples ("Texto", "Imagem", "Botão").
- Ao clicar: contorno sólido `rose-600`, ao estilo do Figma, e abre o modal.
- O modal é pequeno, encostado ao lado oposto ao elemento, sem o tapar, e o resultado vê-se enquanto se escreve.
- O título diz sempre onde se está, por exemplo **Hero › Título principal**.
- Todos os elementos são alcançáveis por teclado; `Esc` fecha o modal.
- Ao sair com alterações por guardar, pedir confirmação.
- Interface em português de Portugal pré-AO90, sem travessões e sem termos técnicos (nada de "slug", "URL" ou "key").

### Modal de texto

- Dois campos visíveis ao mesmo tempo: **Português** e **English**, cada um claramente identificado.
- **Tamanho:** P, M, G (M é o actual).
- **Peso:** Normal, Negrito. A Poppins só está carregada em 400 e 700.
- **Itálico:** ligar ou desligar (carregar o estilo `italic` da fonte).
- Botões **Concluir**, **Cancelar** e **Repor original**.
- Os estilos usam um mapa de classes Tailwind completas e escritas por extenso, com variantes responsivas.

### Modal de imagem

- Imagem actual em grande, no topo.
- **Trocar imagem**, **Apagar imagem**, **Repor original** e altura P, M, G (largura só onde não parta a grelha).
- Antes do envio, validar tipo e tamanho (até 5 MB), com barra de progresso. Reutilizar `UploadImagens`.
- **Hero:** o vídeo cobre a imagem. Se a imagem for trocada ou apagada, desligar o vídeo (`semVideo`) e dizê-lo no modal.

### Imagem apagada

Nunca passar `src` vazio ao `next/image`. Criar um único `PlaceholderImagem`: gradiente suave nas cores do site, ícone e a frase "Sem imagem". No modo de edição mostra também **Adicionar imagem**. No Hero, o gradiente é escuro para o texto continuar legível.

### Cartões que vêm de conteúdos (serviços, projectos, artigos, parceiros)

- O modal diz: "Este é um projecto. A alteração aparece em todas as páginas onde ele é mostrado." (adaptar ao tipo).
- Editar altera o próprio registo, mas só ao **Publicar** (fica pendente no rascunho).
- **Apagar imagem** mantém o registo e mostra o placeholder. A API, a validação do painel e o mapeamento em `cms.ts` têm de aceitar imagem vazia.
- **Apagar projecto** (ou artigo, serviço, parceiro) é um botão separado, vermelho, com confirmação que mostra o nome. Também só se aplica ao Publicar, e respeita as permissões actuais.

---

## Etapas

1. **Levantamento:** listar os elementos editáveis da Home, o que a API já suporta e o que falta.
2. **API:** rascunho, publicação e leitura pública.
3. **Leitura no site:** `ContentProvider` com conteúdo publicado, sem mudança visual.
4. **Editor de texto:** `iframe`, contornos, modal bilingue, rascunho e publicar. Testar primeiro só no Hero e depois no resto da Home.
5. **Imagens:** trocar, apagar, repor e placeholder.
6. **Estilos:** opções fixas.
7. **Cartões de conteúdos:** editar e apagar.

No fim da etapa 4 já tem de existir algo utilizável pelo cliente. Não começar a etapa seguinte com a anterior partida.

## Critérios de aceitação

- Alterar o título do Hero em PT e EN, guardar rascunho (o site público não muda), publicar (muda).
- Recarregar o editor mantém o rascunho.
- Trocar e apagar uma imagem sem erros e sem quebrar o layout.
- Utilizador sem sessão não lê nem altera rascunhos.
- Com a API desligada, a Home continua a funcionar.
- Home pública sem diferenças visuais antes da primeira publicação.
- Testado em 1366 px, 1920 px e 390 px.
- `tsc`, `lint` e `build` sem erros novos.


## Resultado da implementação

### Decisões confirmadas (etapas 1)
- Modelo API: opção A, tabela `PaginaEdicao` por página (`rascunho` JSON, `publicado` JSON, `versao` Int).
- Carga pública: opção A, `app/page.tsx` (servidor) lê publicado com timeout curto e passa ao `ContentProvider`; fallback para valores do código.
- Cartões CMS: opção A, patches pendentes no rascunho e aplicação transaccional ao publicar.

### Etapa 1: Levantamento
- Home mapeada: Hero, Needs, About, Services (projectos), HowItWorks, WhyUs, Partners, Blog, FinalCta, Contact.
- Textos editáveis: caminhos do dicionário `home.*` (inclui títulos, subtítulos, etiquetas, botões e passos/razões). Imagens de secção: `home.hero.image`, `home.about.image`, `home.why.0-4.image`.
- Cartões vindos de CMS na Home: serviços (Needs), projectos (Services/accordion), artigos (Blog), parceiros (Partners).
- API já existente: autenticação/sessões/papéis, auditoria, upload Cloudinary (`POST /api/v1/conteudos/imagens`), CRUD de textos/artigos/projectos/serviços/parceiros, leitura pública.
- Lacunas confirmadas: sem rascunho/publicação/versionamento por página; sem campos de estilo; sem carga servidor do conteúdo do editor; sem modo de edição/iframe/postMessage; imagens de registos obrigatórias na API/validação.
- Ficheiros principais analisados: `app/page.tsx`, `app/layout.tsx`, `app/lib/LanguageContext.tsx`, `app/lib/cms.ts`, `app/components/homeComponents/*`, `app/components/Preloader.tsx`, `app/components/BotaoFlutuanteAdmin.tsx`, `app/cpn/(painel)/layout.tsx`, `app/cpn/(painel)/conteudos/page.tsx`, API `src/conteudos/*` e `prisma/schema.prisma`.

### Etapa 2: API (concluída, base)
- Adicionado modelo Prisma `PaginaEdicao` e migração `prisma/migrations/20261227000000_pagina_edicao/migration.sql`.
- Novo serviço `PaginasEditorService` com validação de página/campos/tipos/tamanhos/peso/itálico/origem de URL de imagem e validação de patches de registos.
- Endpoints admin (ADMIN/EDITOR): `GET/PUT/DELETE /api/v1/conteudos/paginas/:pagina/rascunho`, `POST /api/v1/conteudos/paginas/:pagina/publicar`.
- Endpoint público: `GET /api/v1/publico/conteudos/paginas/:pagina`.
- Publicação aplica patches pendentes de registos em transacção, grava publicado, limpa rascunho, incrementa versão e regista auditoria.
- Conflito de versão tratado (erro 409) no guardar/publicar.
- DTOs de imagem/logo aceitam valor vazio para suportar "apagar imagem" (etapas seguintes).
- Testes: `npx prisma generate` OK; `npm run build` (API) OK; `npx tsc --noEmit` falha apenas em scripts de seed pré-existentes (`prisma/seed-*.ts`).

### Etapa 3: Leitura no site (concluída)
- `app/lib/cms.ts`: `fetchPaginaPublicada()` com timeout curto e fallback seguro.
- `app/page.tsx` passou a servidor e carrega conteúdo publicado da Home.
- Criado `ContentProvider` (`app/components/editor/ContentProvider.tsx`) com estado de rascunho/publicado/modo embutido/modo edição e canal `postMessage` (origem validada).
- `HomePageClient` envolve a Home no `ContentProvider`.
- Sem mudança visual esperada sem conteúdo publicado.

### Etapa 4: Editor de texto (concluída, utilizável)
- Painel: nova rota `/cpn/editor` com barra (Página Início, PC/Telemóvel, Português/English, estado, Guardar rascunho, Publicar) e iframe `/?editar=1&lang=...`.
- Menu do painel: entrada "Editar site".
- Iframe comunica por `postMessage` (pronto/init/rascunho alterado). Guarda/publica pela API com versão.
- Modo embutido (`?editar=1`): preloader suprimido, hero forçado visível, SplashCursor escondido, botão flutuante admin escondido, animações/parallax/marquee desactivados nos componentes da Home.
- Links/botões não navegam em modo de edição (captura no ContentProvider).
- `EditableText` criado e aplicado aos textos/botões da Home (Hero, Needs, About, Projects, HowItWorks, WhyUs, Partners, Blog, FinalCta, Contact).
- Modal de texto no iframe: PT/EN visíveis, tamanho P/M/G, peso Normal/Negrito, itálico, Concluir/Cancelar/Repor original, pré-visualização ao escrever.
- Nota: o tamanho usa mapas de classes Tailwind por componente (necessário para não quebrar escalas existentes); falta afinar casos específicos se necessário.

### Etapa 5: Imagens (pendente)
- Não implementada nesta entrega (trocar/apagar/repor/placeholder/modal de imagem).

### Etapa 6: Estilos (parcial)
- Texto: tamanho/peso/itálico no modal (P/M/G). Imagem: pendente.

### Etapa 7: Cartões de conteúdos (pendente)
- Não implementada na UI. API já prevê patches/apagar para serviços/projectos/artigos/parceiros ao publicar.

### Testes executados
- Frontend: `npx tsc --noEmit` OK; `npm run build` OK (inclui `/cpn/editor` e `/` dinâmica).
- Frontend lint: existem erros/warnings pré-existentes no repositório; os erros introduzidos nos ficheiros tocados foram corrigidos (restam avisos menores pré-existentes noutros ficheiros).
- API: `npx prisma generate` OK; `npm run build` OK.
- Teste manual no browser: não executado neste ambiente (sem browser/app em execução). Requer validação manual.

### Problemas em aberto / próximos passos
- Implementar Etapa 5 (EditableImage, PlaceholderImagem, upload/repor/apagar, `semVideo` no Hero).
- Implementar Etapa 7 (editar/apagar cartões CMS com patches pendentes e confirmação).
- Ligar modal de imagem e estilos de imagem (altura/largura) onde o layout permitir.
- Mostrar "Alteração aparece em todas as páginas..." nos cartões CMS.
- Validar manualmente no browser: editar título Hero PT/EN, guardar rascunho, publicar, recarregar editor, e confirmar que público só muda após publicar.
- Rever se o rascunho deve também suportar alteração de imagens de registos CMS (logo/imagem) e eliminar registo com confirmação no editor.
