/**
 * ⚠️ DADOS DE EXEMPLO, só para pré-visualizares a galeria de projectos.
 * NÃO SÃO PROJECTOS REAIS. Substitui por dados reais antes de publicar.
 * As imagens vêm de um serviço remoto (Unsplash), não são ficheiros locais.
 */

export type PortfolioCard = {
  slug: string;
  client: string;
  title: string;
  titleEn?: string;
  image: string;
  category: string;
  categoryEn?: string;
  serviceId?: string;
  objective: string;
  objectiveEn?: string;
  solution: string[];
  solutionEn?: string[];
  gallery: string[];
};

export function localizeProject(project: PortfolioCard, locale: 'pt' | 'en'): PortfolioCard {
  if (locale !== 'en') return project;
  return {
    ...project,
    title: project.titleEn ?? project.title,
    category: project.categoryEn ?? project.category,
    objective: project.objectiveEn ?? project.objective,
    solution: project.solutionEn ?? project.solution,
  };
}

export const PROJECTS: PortfolioCard[] = [
  {
    slug: 'sabores-de-angola',
    client: 'Sabores de Angola',
    title: 'Catálogo de produto',
    titleEn: 'Product catalogue',
    image:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&q=80',
    category: 'Serviços gráficos',
    categoryEn: 'Graphic services',
    serviceId: 'servicos-graficos',
    objective: 'Reforçar a presença no mercado nacional com um catálogo físico que transmitisse qualidade e tradição.',
    objectiveEn: 'Strengthen national market presence with a physical catalogue that conveyed quality and tradition.',
    solution: [
      'Desenvolvemos uma linha editorial alinhada com a identidade visual da marca, escolhendo papéis com toque quente e acabamento mate.',
      'A estrutura do catálogo priorizou a legibilidade, com hierarquia clara entre famílias de produto e detalhes técnicos.',
      'A impressão foi feita em offset de quatro cores, com revisão de cor presencial para garantir fidelidade ao briefing.',
    ],
    solutionEn: [
      'We developed an editorial line aligned with the brand identity, choosing papers with a warm feel and matte finish.',
      'The catalogue structure prioritized readability, with a clear hierarchy between product families and technical details.',
      'Printing was done in four-color offset, with in-person color review to ensure fidelity to the brief.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&q=80',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=900&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
    ],
  },
  {
    slug: 'cafe-kianda',
    client: 'Café Kianda',
    title: 'Rebranding e embalagem',
    titleEn: 'Rebranding and packaging',
    image:
      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900&q=80',
    category: 'Comunicação institucional',
    categoryEn: 'Corporate communication',
    serviceId: 'comunicacao-institucional',
    objective: 'Modernizar a imagem da marca sem perder a ligação à origem angolana do café.',
    objectiveEn: 'Modernize the brand image without losing its connection to the Angolan origin of the coffee.',
    solution: [
      'Criámos um sistema de marca coerente, com paleta enxuta, tipografia com personalidade e regras de aplicação claras.',
      'Desenhámos embalagens funcionais para canal de retalho e para gamas premium, otimizando espaço de prateleira.',
      'Produzimos o primeiro lote com controlo de cor e acabamento, garantindo consistência entre o digital e o físico.',
    ],
    solutionEn: [
      'We created a coherent brand system, with a restrained palette, distinctive typography and clear application rules.',
      'We designed functional packaging for retail and premium ranges, optimizing shelf space.',
      'We produced the first batch with color and finish control, ensuring consistency between digital and physical.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900&q=80',
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=900&q=80',
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=900&q=80',
    ],
  },
  {
    slug: 'mercado-central',
    client: 'Mercado Central',
    title: 'Sinalética exterior',
    titleEn: 'Outdoor signage',
    image:
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
    category: 'Publicidade e propaganda',
    categoryEn: 'Advertising and promotion',
    serviceId: 'publicidade-propaganda',
    objective: 'Tornar o espaço mais intuitivo para visitantes e comerciantes, com uma linguagem visual comum.',
    objectiveEn: 'Make the space more intuitive for visitors and merchants, with a common visual language.',
    solution: [
      'Levantamento prévio das zonas de maior fluxo para definir hierarquia de informação e suportes mais adequados.',
      'Desenvolvemos painéis em lona reforçada e pórticos em alumínio, preparados para exterior e manutenção simples.',
      'Implementámos um sistema modular, com peças de reposição independentes, reduzindo custos de atualização.',
    ],
    solutionEn: [
      'We surveyed the highest-traffic areas to define information hierarchy and the most suitable supports.',
      'We developed reinforced canvas panels and aluminum frames, prepared for outdoor use and easy maintenance.',
      'We implemented a modular system with independent replacement parts, reducing update costs.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
      'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=900&q=80',
    ],
  },
  {
    slug: 'nova-vida-eventos',
    client: 'Nova Vida Eventos',
    title: 'Materiais de evento',
    titleEn: 'Event materials',
    image:
      'https://images.unsplash.com/photo-1587440871875-191322ee64b0?w=900&q=80',
    category: 'Publicidade e propaganda',
    categoryEn: 'Advertising and promotion',
    serviceId: 'publicidade-propaganda',
    objective: 'Criar uma experiência coerente entre o espaço físico e os suportes digitais do evento.',
    objectiveEn: 'Create a coherent experience between the physical space and the event’s digital materials.',
    solution: [
      'Desenhámos um sistema visual modular para palcos, zonas de entrada e áreas de catering, com elementos reutilizáveis.',
      'Produzimos painéis, roll-ups, crachás e sacos com a mesma paleta e estilo, garantindo consistência.',
      'A execução foi acompanhada presencialmente durante o evento para ajustes de última hora e reposição de stock.',
    ],
    solutionEn: [
      'We designed a modular visual system for stages, entry areas and catering zones, with reusable elements.',
      'We produced panels, roll-ups, badges and bags with the same palette and style, ensuring consistency.',
      'Execution was followed on-site during the event for last-minute adjustments and stock replenishment.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1587440871875-191322ee64b0?w=900&q=80',
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
    ],
  },
  {
    slug: 'grupo-luanda-norte',
    client: 'Grupo Luanda Norte',
    title: 'Identidade corporativa',
    titleEn: 'Corporate identity',
    image:
      'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=900&q=80',
    category: 'Comunicação institucional',
    categoryEn: 'Corporate communication',
    serviceId: 'comunicacao-institucional',
    objective: 'Unificar a comunicação de várias empresas do grupo sob uma marca forte e reconhecível.',
    objectiveEn: 'Unify communication across several group companies under a strong, recognizable brand.',
    solution: [
      'Desenvolvemos uma identidade visual flexível, com versões para comunicação digital e impressa, sem perder legibilidade.',
      'Criámos um manual de aplicação com regras para papelaria, sinalética, redes sociais e apresentações institucionais.',
      'Acompanhámos a implementação ao longo de seis meses, garantindo consistência em todos os touchpoints.',
    ],
    solutionEn: [
      'We developed a flexible visual identity, with versions for digital and print communication, without losing readability.',
      'We created an application manual with rules for stationery, signage, social media and corporate presentations.',
      'We followed implementation over six months, ensuring consistency across all touchpoints.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=900&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=900&q=80',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=900&q=80',
    ],
  },
  {
    slug: 'feira-do-artesao',
    client: 'Feira do Artesão',
    title: 'Sinalética e brindes',
    titleEn: 'Signage and gifts',
    image:
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900&q=80',
    category: 'brindes personalizados',
    categoryEn: 'Personalised gifts',
    serviceId: 'brindes-personalizados',
    objective: 'Dar visibilidade aos artesãos locais e tornar o espaço da feira mais apelativo para visitantes.',
    objectiveEn: 'Give visibility to local artisans and make the fair space more appealing to visitors.',
    solution: [
      'Desenhámos uma linha de sinalética com materiais resistentes, adequada a condições exteriores e montagem temporária.',
      'Produzimos brindes personalizados com motivos inspirados no trabalho dos artesãos, funcionando como cartão de visita.',
      'Coordenámos a produção com o calendário do evento, cumprindo prazos apertados sem sacrificar a qualidade.',
    ],
    solutionEn: [
      'We designed a signage line with durable materials, suitable for outdoor conditions and temporary setup.',
      'We produced personalized gifts inspired by the artisans’ work, serving as a calling card.',
      'We coordinated production with the event schedule, meeting tight deadlines without sacrificing quality.',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900&q=80',
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=900&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
    ],
  },
];
