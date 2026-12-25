export type ServiceItem = {
  id: string;
  slug: string;
  number: string;
  title: string;
  titleEn?: string;
  category: string;
  categoryEn?: string;
  description: string;
  descriptionEn?: string;
  items: string[];
  itemsEn?: string[];
  accent: string;
  image: string;
  href: string;
  needTitle: string;
  needTitleEn?: string;
  needCategory: string;
  needCategoryEn?: string;
  serviceTitle: string;
  serviceTitleEn?: string;
  subtitle: string;
};

export function localizeService(service: ServiceItem, locale: 'pt' | 'en'): ServiceItem {
  if (locale !== 'en') return service;
  return {
    ...service,
    title: service.titleEn ?? service.title,
    category: service.categoryEn ?? service.category,
    description: service.descriptionEn ?? service.description,
    items: service.itemsEn ?? service.items,
    needTitle: service.needTitleEn ?? service.needTitle,
    needCategory: service.needCategoryEn ?? service.needCategory,
    serviceTitle: service.serviceTitleEn ?? service.serviceTitle,
  };
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'comunicacao-institucional',
    slug: 'comunicacao-institucional',
    number: '01',
    title: 'Comunicação institucional',
    titleEn: 'Corporate communication',
    category: 'Comunicação institucional',
    categoryEn: 'Corporate communication',
    description:
      'Materiais que apresentam a sua empresa com uma imagem profissional e consistente.',
    descriptionEn: 'Materials that present your company with a professional and consistent image.',
    items: [
      'cartões de visita',
      'papel de carta',
      'envelopes',
      'pastas',
      'apresentações institucionais',
      'brochuras',
      'catálogos',
      'materiais corporativos',
    ],
    itemsEn: [
      'business cards',
      'letterhead',
      'envelopes',
      'folders',
      'corporate presentations',
      'brochures',
      'catalogues',
      'corporate materials',
    ],
    accent: 'bg-violet-500',
    image:
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=900&q=80',
    href: '/servicos/comunicacao-institucional',
    needTitle: 'Uma primeira impressão profissional',
    needTitleEn: 'A professional first impression',
    needCategory: 'Cartões de visita',
    needCategoryEn: 'Business cards',
    serviceTitle: 'Identidade visual que traduz a sua marca',
    serviceTitleEn: 'Visual identity that reflects your brand',
    subtitle: 'Gráfica Viva',
  },
  {
    id: 'publicidade-propaganda',
    slug: 'publicidade-propaganda',
    number: '02',
    title: 'Publicidade e propaganda',
    titleEn: 'Advertising and promotion',
    category: 'Publicidade e propaganda',
    categoryEn: 'Advertising and promotion',
    description: 'Soluções para colocar a sua marca à frente das pessoas certas.',
    descriptionEn: 'Solutions to put your brand in front of the right people.',
    items: [
      'flyers',
      'cartazes',
      'banners',
      'lonas',
      'materiais promocionais',
      'campanhas publicitárias',
      'comunicação para eventos',
    ],
    itemsEn: [
      'flyers',
      'posters',
      'banners',
      'tarpaulins',
      'promotional materials',
      'advertising campaigns',
      'event communication',
    ],
    accent: 'bg-sky-500',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80',
    href: '/servicos/publicidade-propaganda',
    needTitle: 'A sua mensagem, clara e apelativa',
    needTitleEn: 'Your message, clear and appealing',
    needCategory: 'Flyers e brochuras',
    needCategoryEn: 'Flyers and brochures',
    serviceTitle: 'Qualidade e atenção ao detalhe',
    serviceTitleEn: 'Quality and attention to detail',
    subtitle: 'Gráfica Viva',
  },
  {
    id: 'servicos-graficos',
    slug: 'servicos-graficos',
    number: '03',
    title: 'Serviços gráficos',
    titleEn: 'Graphic services',
    category: 'Serviços gráficos',
    categoryEn: 'Graphic services',
    description:
      'Do ficheiro final ao produto físico, tratamos da produção dos seus materiais gráficos.',
    descriptionEn: 'From the final file to the physical product, we handle the production of your graphic materials.',
    items: [
      'impressão digital',
      'impressão de documentos',
      'flyers',
      'cartões',
      'brochuras',
      'catálogos',
      'convites',
      'materiais personalizados',
    ],
    itemsEn: [
      'digital printing',
      'document printing',
      'flyers',
      'cards',
      'brochures',
      'catalogues',
      'invitations',
      'custom materials',
    ],
    accent: 'bg-rose-500',
    image:
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=900&q=80',
    href: '/servicos/servicos-graficos',
    needTitle: 'Visibilidade em grande formato',
    needTitleEn: 'Large-format visibility',
    needCategory: 'Banners e lonas',
    needCategoryEn: 'Banners and tarpaulins',
    serviceTitle: 'Banners, lonas e visibilidade',
    serviceTitleEn: 'Banners, tarpaulins and visibility',
    subtitle: 'Gráfica Viva',
  },
  {
    id: 'brindes-personalizados',
    slug: 'brindes-personalizados',
    number: '04',
    title: 'Brindes personalizados',
    titleEn: 'Personalised gifts',
    category: 'Brindes personalizados',
    categoryEn: 'Personalised gifts',
    description: 'Transforme objectos do dia a dia em pontos de contacto com a sua marca.',
    descriptionEn: 'Turn everyday objects into touchpoints for your brand.',
    items: ['canetas', 't shirts', 'sacos', 'canecas', 'agendas'],
    itemsEn: ['pens', 't-shirts', 'bags', 'mugs', 'notebooks'],
    accent: 'bg-pink-400',
    image:
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=900&q=80',
    href: '/servicos/brindes-personalizados',
    needTitle: 'Valorize a apresentação do produto',
    needTitleEn: 'Enhance your product presentation',
    needCategory: 'Embalagens',
    needCategoryEn: 'Packaging',
    serviceTitle: 'Soluções que valorizam o produto',
    serviceTitleEn: 'Solutions that add value to your product',
    subtitle: 'Gráfica Viva',
  },
  {
    id: 'websites-profissionais',
    slug: 'websites-profissionais',
    number: '05',
    title: 'Websites profissionais',
    titleEn: 'Professional websites',
    category: 'Websites profissionais',
    categoryEn: 'Professional websites',
    description:
      'Criamos websites modernos, responsivos e pensados para representar o seu negócio no digital.',
    descriptionEn: 'We create modern, responsive websites designed to represent your business online.',
    items: [
      'websites institucionais',
      'landing pages',
      'websites empresariais',
      'páginas de apresentação de produtos e serviços',
    ],
    itemsEn: [
      'corporate websites',
      'landing pages',
      'business websites',
      'product and service presentation pages',
    ],
    accent: 'bg-orange-500',
    image:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&q=80',
    href: '/servicos/websites-profissionais',
    needTitle: 'A marca em cada objeto',
    needTitleEn: 'Your brand on every object',
    needCategory: 'Brindes personalizados',
    needCategoryEn: 'Personalised gifts',
    serviceTitle: 'Espaços com identidade profissional',
    serviceTitleEn: 'Spaces with a professional identity',
    subtitle: 'Gráfica Viva',
  },
  {
    id: 'aplicacoes',
    slug: 'aplicacoes',
    number: '06',
    title: 'Aplicações à medida',
    titleEn: 'Custom applications',
    category: 'Aplicações',
    categoryEn: 'Applications',
    description:
      'Soluções digitais desenvolvidas para responder às necessidades específicas do seu negócio.',
    descriptionEn: 'Digital solutions developed to meet the specific needs of your business.',
    items: [
      'aplicações móveis',
      'sistemas internos',
      'plataformas digitais',
      'soluções personalizadas',
    ],
    itemsEn: [
      'mobile applications',
      'internal systems',
      'digital platforms',
      'custom solutions',
    ],
    accent: 'bg-amber-500',
    image:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900&q=80',
    href: '/servicos/aplicacoes',
    needTitle: 'Espaços com identidade clara',
    needTitleEn: 'Spaces with a clear identity',
    needCategory: 'Sinalética',
    needCategoryEn: 'Signage',
    serviceTitle: 'Materiais para empresas e eventos',
    serviceTitleEn: 'Materials for companies and events',
    subtitle: 'Gráfica Viva',
  },
];
