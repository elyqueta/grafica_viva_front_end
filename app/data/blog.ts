/**
 * ⚠️ DADOS DE EXEMPLO, só para pré-visualizares a listagem de artigos.
 * NÃO SÃO ARTIGOS REAIS. Substitui por conteúdo real antes de publicar.
 * As imagens vêm de um serviço remoto (Unsplash), não são ficheiros locais.
 */

export type ImagemGaleria = { src: string; legenda?: string; legendaEn?: string };

export type BlogPost = {
  slug: string;
  title: string;
  titleEn?: string;
  excerpt: string;
  excerptEn?: string;
  date: string;
  dateEn?: string;
  image: string;
  category: string;
  categoryEn?: string;
  body: string[];
  bodyEn?: string[];
  gallery: ImagemGaleria[];
};

export function normalizarGaleria(valor: unknown): ImagemGaleria[] {
  if (!Array.isArray(valor)) return [];
  return valor.map((item) => {
    if (typeof item === 'string') return item.trim() ? { src: item.trim() } : null;
    if (item && typeof item === 'object') {
      const o = item as Record<string, unknown>;
      const src = typeof o.src === 'string' ? o.src.trim() : (typeof o.url === 'string' ? o.url.trim() : '');
      if (!src) return null;
      const legenda = typeof o.legenda === 'string' ? o.legenda : (typeof o.caption === 'string' ? o.caption : undefined);
      const legendaEn = typeof o.legendaEn === 'string' ? o.legendaEn : (typeof o.captionEn === 'string' ? o.captionEn : undefined);
      return { src, ...(legenda ? { legenda } : {}), ...(legendaEn ? { legendaEn } : {}) };
    }
    return null;
  }).filter((x): x is ImagemGaleria => !!x && !!x.src);
}

export function localizeBlogPost(post: BlogPost, locale: 'pt' | 'en'): BlogPost {
  if (locale !== 'en') return post;
  return {
    ...post,
    title: post.titleEn ?? post.title,
    excerpt: post.excerptEn ?? post.excerpt,
    date: post.dateEn ?? post.date,
    body: post.bodyEn ?? post.body,
  };
}

const BLOG_POSTS_RAW: Array<Omit<BlogPost, 'gallery'> & { gallery: Array<string | ImagemGaleria> }> = [
  {
    slug: "papel-certo-para-a-tua-marca",
    title: "Como escolher o papel certo para a tua marca",
    titleEn: "How to choose the right paper for your brand",
    excerpt:
      "A textura e a gramagem do papel comunicam tanto quanto o design. um guia prático para não errar na escolha.",
    excerptEn: "Paper texture and weight communicate as much as design. A practical guide to getting the choice right.",
    date: "jan 2026",
    dateEn: "Jan 2026",
    image:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200&q=80",
    category: "Papel",
    categoryEn: "Paper",
    body: [
      "O papel é o suporte mais antigo da comunicação visual e continua a ser o primeiro contacto físico entre uma marca e o seu público. antes de escolher, é importante entender que a gramagem influencia a percepção de valor: um cartão de visita com 250 g/m2 transmite solidez, enquanto um folheto de 135 g/m2 sugere leveza e economia.",
      "A textura também comunica. Papéis com acabamento mate funcionam bem para marcas que querem passar serenidade e sobriedade; papéis com verniz ou acabamento cold set adicionam destaque a pontos específicos sem perder a elegância. para embalagens, a resistência à rutura e à humidade pode ser mais importante do que a cor.",
      "Na prática, recomendamos pedir provas físicas antes de fechar tiragem. a cor no monitor nunca é igual à cor impressa, e pequenas diferenças de tonalidade podem alterar completamente o resultado final. se o briefing pedir consistência com elementos digitais, o melhor caminho é um papel com revestimento uniforme e calibração de cor em offset.",
    ],
    bodyEn: [
      "Paper is the oldest medium in visual communication and remains the first physical contact between a brand and its audience. Before choosing, it is important to understand that weight influences perceived value: a 250 g/m2 business card conveys solidity, while a 135 g/m2 leaflet suggests lightness and economy.",
      "Texture also communicates. Matte finishes work well for brands that want to convey calm and sobriety; varnish or cold set finishes add emphasis to specific points without losing elegance. For packaging, resistance to tearing and moisture can be more important than color.",
      "In practice, we recommend requesting physical proofs before closing a print run. On-screen color is never the same as printed color, and small tonal differences can completely change the final result. If the brief calls for consistency with digital elements, the best path is a paper with uniform coating and offset color calibration.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200&q=80",
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200&q=80",
    ],
  },
  {
    slug: "embalagem-sustentavel-2026",
    title: "Tendências de embalagem sustentável em 2026",
    titleEn: "Sustainable packaging trends in 2026",
    excerpt:
      "Materiais reciclados, menos tinta, mais impacto. o que estamos a ver mudar na produção de embalagens.",
    excerptEn: "Recycled materials, less ink, more impact. What we are seeing change in packaging production.",
    date: "fev 2026",
    dateEn: "Feb 2026",
    image:
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80",
    category: "Embalagem",
    categoryEn: "Packaging",
    body: [
      "A sustentabilidade deixou de ser um diferencial para ser uma expectativa. em 2026, os pedidos de embalagens recicladas, com certificação florestal e menor consumo de tinta continuam a crescer. a boa notícia é que é possível reduzir o impacto ambiental sem sacrificar a protecção do produto.",
      "Um dos erros mais comuns é escolher um material reciclado sem testar a resistência final. papel reciclado pode ter gramagens mais baixas e menor homogeneidade; por isso, a estrutura da embalagem deve ser redesenhada, não só substituída a matéria-prima. outro ponto importante é reduzir o número de cores na impressão: menos tinta significa menor impacto e custo.",
      "Na gráfica, temos visto uma adesão forte a tintas base água e a vernizes aquosos, que preservam a reciclabilidade da embalagem. se o projecto permitir, sugerimos layouts mais enxutos, com espaço para mensagens curtas e códigos QR que ligam a conteúdos digitais.",
    ],
    bodyEn: [
      "Sustainability is no longer a differentiator; it is an expectation. In 2026, requests for recycled packaging with forest certification and lower ink use continue to grow. The good news is that it is possible to reduce environmental impact without sacrificing product protection.",
      "One of the most common mistakes is choosing a recycled material without testing final strength. Recycled paper can have lower weight and less uniformity; therefore, the packaging structure should be redesigned, not just the raw material replaced. Another important point is reducing the number of print colors: less ink means lower impact and cost.",
      "In print, we have seen strong adoption of water-based inks and aqueous varnishes, which preserve packaging recyclability. If the project allows, we suggest leaner layouts with space for short messages and QR codes linking to digital content.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80",
      "https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=1200&q=80",
    ],
  },
  {
    slug: "sinaletica-que-vende",
    title: "Sinalética que vende: o que aprendemos em 50 projectos",
    titleEn: "Signage that sells: what we learned in 50 projects",
    excerpt:
      "Nem sempre o maior letreiro é o mais eficaz. partilhamos os padrões que realmente funcionam.",
    excerptEn: "The biggest sign is not always the most effective. We share the patterns that really work.",
    date: "mar 2026",
    dateEn: "Mar 2026",
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80",
    category: "Sinalética",
    categoryEn: "Signage",
    body: [
      "Ao longo de 50 projectos de sinalética, percebemos que a eficácia raramente está no tamanho, mas na clareza da mensagem e na relação entre o suporte e o contexto. um letreiro grande mal colocado comunica menos do que um sinal médio na altura dos olhos, com contraste suficiente para ser lido em movimento.",
      "O segundo padrão que repetimos é a redução da informação. cada ponto de contacto deve ter apenas o essencial: nome, actividade e, quando necessário, um indicador de direcção. cores em quantidade reduzem a legibilidade; preferimos paletas enxutas, com uma cor dominante e um acento para destaque.",
      "Para exteriores, o suporte deve ser escolhido com base na exposição solar e à chuva. materiais como alumínio composto e pvc expandido resistem bem, mas o acabamento superficial faz diferença: um mate com UV protege a cor por mais tempo e reduz o brilho incómodo para condutores.",
    ],
    bodyEn: [
      "Across 50 signage projects, we learned that effectiveness is rarely about size, but about message clarity and the relationship between the support and its context. A large, poorly placed sign communicates less than a medium sign at eye level with enough contrast to be read in motion.",
      "The second pattern we repeat is reducing information. Each touchpoint should have only the essentials: name, activity and, when needed, a direction indicator. Too many colors reduce readability; we prefer restrained palettes with one dominant color and an accent.",
      "For outdoor use, the support should be chosen based on sun and rain exposure. Materials like composite aluminum and expanded PVC hold up well, but surface finish makes a difference: a matte UV finish protects color longer and reduces glare for drivers.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    ],
  },
  {
    slug: "identidade-visual-para-startups",
    title: "Identidade visual para startups: por onde começar",
    titleEn: "Visual identity for startups: where to start",
    excerpt:
      "Do logo às regras de aplicação, um percurso enxuto para quem está a lançar uma marca do zero.",
    excerptEn: "From logo to application rules, a lean path for anyone launching a brand from scratch.",
    date: "abr 2026",
    dateEn: "Apr 2026",
    image:
      "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1200&q=80",
    category: "Identidade visual",
    categoryEn: "Visual identity",
    body: [
      "Para uma startup, a identidade visual não precisa ser um sistema complexo desde o primeiro dia. o mais importante é definir uma paleta enxuta, uma tipografia legível e um logotipo que funcione em tamanhos pequenos, como favicon e cartões de visita.",
      "Recomendamos começar por um manual básico: cores principais e secundárias, regras de uso do logotipo, modelo de cartão de visita e padrão para redes sociais. isso evita que cada designer ou parceiro aplique a marca de forma diferente. com quatro ou cinco regras claras, a consistência aparece naturalmente.",
      "A eficácia da identidade mede-se pela velocidade de reconhecimento. se o cliente consegue identificar a marca num cartão, num post ou num saco sem ler o nome, o sistema está a funcionar. essa é a métrica que usamos nos primeiros meses de implementação.",
    ],
    bodyEn: [
      "For a startup, visual identity does not need to be a complex system from day one. The most important thing is to define a lean palette, readable typography and a logo that works at small sizes, such as favicons and business cards.",
      "We recommend starting with a basic manual: primary and secondary colors, logo usage rules, a business card template and a social media pattern. This prevents each designer or partner from applying the brand differently. With four or five clear rules, consistency appears naturally.",
      "Identity effectiveness is measured by recognition speed. If the customer can identify the brand on a card, post or bag without reading the name, the system is working. That is the metric we use in the first months of implementation.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1200&q=80",
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=1200&q=80",
    ],
  },
  {
    slug: "design-para-redes-sociais",
    title: "Design para redes sociais: consistência sem aborrecimento",
    titleEn: "Social media design: consistency without boredom",
    excerpt:
      "Como manter uma linguagem visual coerente sem repetir sempre a mesma peça.",
    excerptEn: "How to keep a coherent visual language without repeating the same piece every time.",
    date: "mai 2026",
    dateEn: "May 2026",
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80",
    category: "Digital",
    categoryEn: "Digital",
    body: [
      "A consistência nas redes sociais não significa repetir a mesma imagem todos os dias. significa criar uma linguagem que o público reconhece mesmo sem ver o nome da marca. para isso, usamos ângulos de composição semelhantes, paleta fixa e um tratamento tipográfico repetido.",
      "Um erro frequente é adaptar peças criadas para impressão directamente para digital, sem ajustar contraste ou leitura em ecrãs pequenos. para redes sociais, recomendamos contrastes mais fortes e texto reduzido ao mínimo. a peça deve ser compreendida em menos de dois segundos.",
      "Outro ponto é o calendário editorial: se a marca publica todas as semanas no mesmo dia e com a mesma estrutura, o utilizador cria expectativa. essa cadência, associada a uma linguagem visual coerente, gera confiança sem necessidade de campanhas caras.",
    ],
    bodyEn: [
      "Consistency on social media does not mean repeating the same image every day. It means creating a language the audience recognizes even without seeing the brand name. For that, we use similar composition angles, a fixed palette and repeated typographic treatment.",
      "A common mistake is adapting pieces created for print directly to digital without adjusting contrast or readability on small screens. For social media, we recommend stronger contrast and minimal text. The piece should be understood in under two seconds.",
      "Another point is the editorial calendar: if the brand publishes every week on the same day and with the same structure, users build expectation. That cadence, combined with a coherent visual language, builds trust without expensive campaigns.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    ],
  },
  {
    slug: "impressao-digital-vs-offset",
    title: "Impressão digital ou offset: qual escolher para o seu projecto",
    titleEn: "Digital or offset printing: which to choose for your project",
    excerpt:
      "entenda as diferenças de tiragem, custo e acabamento para tomar a decisão mais económica.",
    excerptEn: "Understand the differences in run size, cost and finish to make the most economical decision.",
    date: "jun 2026",
    dateEn: "Jun 2026",
    image:
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80",
    category: "Impressão",
    categoryEn: "Printing",
    body: [
      "A escolha entre impressão digital e offset depende, acima de tudo, da tiragem e do prazo. para tiragens curtas, até 500 unidades, a digital costuma ser mais económica porque não excede a preparação de clichês. para tiragens maiores, o offset compensa pelo custo por unidade mais baixo e pela qualidade de cor mais consistente.",
      "O acabamento também influencia a decisão. se o projecto pedir verniz localizado, relevo ou corte especial, o offset oferece mais flexibilidade porque os clichês são produzidos em separado. na digital, esses acabamentos existem, mas com opções mais limitadas e custo por unidade superior.",
      "Recomendamos fazer uma prova física em ambos os processos quando a qualidade for critica. a cor pode variar entre digital e offset, especialmente em tons pastel ou preto intenso. a prova evita surpresas e permite ajustes antes da tiragem final.",
    ],
    bodyEn: [
      "The choice between digital and offset printing depends mainly on run size and deadline. For short runs, up to 500 units, digital is usually more economical because it avoids plate setup. For larger runs, offset pays off with lower unit cost and more consistent color quality.",
      "Finish also influences the decision. If the project requires spot varnish, embossing or special cutting, offset offers more flexibility because plates are produced separately. In digital, these finishes exist but with more limited options and higher unit cost.",
      "We recommend making a physical proof in both processes when quality is critical. Color can vary between digital and offset, especially in pastel tones or deep black. Proofing avoids surprises and allows adjustments before the final run.",
    ],
    gallery: [
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    ],
  },
];

export const BLOG_POSTS: BlogPost[] = BLOG_POSTS_RAW.map((p) => ({ ...p, gallery: normalizarGaleria(p.gallery) }));

export const BLOG_CATEGORIES = Array.from(
  new Set(BLOG_POSTS.map((post) => post.category)),
);
