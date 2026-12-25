/**
 * ⚠️ DADOS DE EXEMPLO, só para pré-visualizares a página de Parceiros.
 * NÃO SÃO PARCEIROS REAIS. Substitui por dados reais antes de publicar.
 * Os logótipos vêm de um serviço de placeholder (placehold.co), não são
 * ficheiros locais.
 */

export type Partner = {
  slug: string;
  name: string;
  logo: string;
  url: string;
  category: string;
  categoryEn?: string;
  description: string;
  descriptionEn?: string;
  contactEmail: string;
  contactPhone: string;
};

export function localizePartner(partner: Partner, locale: 'pt' | 'en'): Partner {
  if (locale !== 'en') return partner;
  return { ...partner, category: partner.categoryEn ?? partner.category, description: partner.descriptionEn ?? partner.description };
}

export const PARTNERS: Partner[] = [
  {
    slug: 'empresa-a',
    name: 'EXEMPLO · Empresa A',
    logo: 'https://placehold.co/160x64/292929/f5f0e6?text=Empresa+A',
    url: 'https://exemplo-empresa-a.com',
    category: 'Tecnologia',
    categoryEn: 'Technology',
    description: 'Parceiro estratégico em soluções digitais e impressão de documentos institucionais.',
    descriptionEn: 'Strategic partner in digital solutions and institutional document printing.',
    contactEmail: 'contacto@empresaa.exemplo',
    contactPhone: '+244 900 000 001',
  },
  {
    slug: 'empresa-b',
    name: 'EXEMPLO · Empresa B',
    logo: 'https://placehold.co/140x64/1f2937/f5f0e6?text=Empresa+B',
    url: 'https://exemplo-empresa-b.com',
    category: 'Retalho',
    categoryEn: 'Retail',
    description: 'Colaboramos em campanhas publicitárias e materiais de ponto de venda.',
    descriptionEn: 'We collaborate on advertising campaigns and point-of-sale materials.',
    contactEmail: 'contacto@empresab.exemplo',
    contactPhone: '+244 900 000 002',
  },
  {
    slug: 'empresa-c',
    name: 'EXEMPLO · Empresa C',
    logo: 'https://placehold.co/180x64/44403c/f5f0e6?text=Empresa+C',
    url: 'https://exemplo-empresa-c.com',
    category: 'Eventos',
    categoryEn: 'Events',
    description: 'Parceria em eventos corporativos, sinalética temporária e brindes personalizados.',
    descriptionEn: 'Partnership in corporate events, temporary signage and personalized gifts.',
    contactEmail: 'contacto@empresac.exemplo',
    contactPhone: '+244 900 000 003',
  },
  {
    slug: 'empresa-d',
    name: 'EXEMPLO · Empresa D',
    logo: 'https://placehold.co/150x64/3f3f46/f5f0e6?text=Empresa+D',
    url: 'https://exemplo-empresa-d.com',
    category: 'Branding',
    categoryEn: 'Branding',
    description: 'Desenvolvimento de identidade visual, papelaria e manuais de marca.',
    descriptionEn: 'Development of visual identity, stationery and brand manuals.',
    contactEmail: 'contacto@empresad.exemplo',
    contactPhone: '+244 900 000 004',
  },
  {
    slug: 'empresa-e',
    name: 'EXEMPLO · Empresa E',
    logo: 'https://placehold.co/170x64/292929/f5f0e6?text=Empresa+E',
    url: 'https://exemplo-empresa-e.com',
    category: 'Logística',
    categoryEn: 'Logistics',
    description: 'Impressão de documentação operacional, etiquetas e comunicação de frota.',
    descriptionEn: 'Printing of operational documentation, labels and fleet communication.',
    contactEmail: 'contacto@empresae.exemplo',
    contactPhone: '+244 900 000 005',
  },
  {
    slug: 'empresa-f',
    name: 'EXEMPLO · Empresa F',
    logo: 'https://placehold.co/140x64/1c1917/f5f0e6?text=Empresa+F',
    url: 'https://exemplo-empresa-f.com',
    category: 'Retalho',
    categoryEn: 'Retail',
    description: 'Suporte em lançamentos de produto, embalagens e materiais promocionais.',
    descriptionEn: 'Support for product launches, packaging and promotional materials.',
    contactEmail: 'contacto@empresaf.exemplo',
    contactPhone: '+244 900 000 006',
  },
  {
    slug: 'empresa-g',
    name: 'EXEMPLO · Empresa G',
    logo: 'https://placehold.co/160x64/27272a/f5f0e6?text=Empresa+G',
    url: 'https://exemplo-empresa-g.com',
    category: 'Tecnologia',
    categoryEn: 'Technology',
    description: 'Produção de interfaces impressas, manuais e suporte a comunicação digital.',
    descriptionEn: 'Production of printed interfaces, manuals and digital communication support.',
    contactEmail: 'contacto@empresag.exemplo',
    contactPhone: '+244 900 000 007',
  },
  {
    slug: 'empresa-h',
    name: 'EXEMPLO · Empresa H',
    logo: 'https://placehold.co/150x64/292524/f5f0e6?text=Empresa+H',
    url: 'https://exemplo-empresa-h.com',
    category: 'Eventos',
    categoryEn: 'Events',
    description: 'Execução de eventos institucionais, backdrops, placas de sinalização e convites.',
    descriptionEn: 'Execution of institutional events, backdrops, signage boards and invitations.',
    contactEmail: 'contacto@empresah.exemplo',
    contactPhone: '+244 900 000 008',
  },
];

export const PARTNER_CATEGORIES = Array.from(
  new Set(PARTNERS.map((partner) => partner.category)),
);