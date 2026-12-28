import { BLOG_POSTS, type BlogPost } from '../data/blog';
import { PROJECTS, type PortfolioCard } from '../data/portfolio';
import { SERVICES, type ServiceItem } from '../data/servicos';
import { PARTNERS, type Partner } from '../data/partners';
import { API_BASE_URL } from './env';

type ArtigoApi = {
  slug: string;
  titulo: string;
  tituloEn?: string | null;
  resumo: string;
  resumoEn?: string | null;
  data: string;
  dataEn?: string | null;
  imagem: string;
  categoria: string;
  categoriaEn?: string | null;
  corpo?: string[] | null;
  corpoEn?: string[] | null;
  galeria?: string[] | null;
};

type ProjetoApi = {
  slug: string;
  cliente: string;
  titulo: string;
  tituloEn?: string | null;
  imagem: string;
  categoria: string;
  categoriaEn?: string | null;
  servicoId?: string | null;
  objectivo: string;
  objectivoEn?: string | null;
  solucao?: string[] | null;
  solucaoEn?: string[] | null;
  galeria?: string[] | null;
};

type ServicoApi = {
  slug: string;
  numero: string;
  titulo: string;
  tituloEn?: string | null;
  categoria: string;
  categoriaEn?: string | null;
  descricao: string;
  descricaoEn?: string | null;
  itens?: string[] | null;
  itensEn?: string[] | null;
  acento: string;
  imagem: string;
  href: string;
  needTitle: string;
  needTitleEn?: string | null;
  needCategory: string;
  needCategoryEn?: string | null;
  serviceTitle: string;
  serviceTitleEn?: string | null;
  subtitulo: string;
};

type ParceiroApi = {
  slug: string;
  nome: string;
  logo: string;
  url: string;
  categoria: string;
  categoriaEn?: string | null;
  descricao: string;
  descricaoEn?: string | null;
  contactEmail: string;
  contactPhone: string;
};

/** No servidor usa a base absoluta; no browser usa o rewrite /api. */
const base = typeof window === 'undefined' ? API_BASE_URL : '';

async function getJson<T>(url: string): Promise<{ reachable: boolean; dados: T | null }> {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return { reachable: true, dados: null };
    return { reachable: true, dados: (await res.json()) as T };
  } catch {
    return { reachable: false, dados: null };
  }
}

const MESES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Datas ISO do calendário do painel passam a etiqueta editorial do site. */
function formatarDataSite(valor: string, idioma: 'pt' | 'en'): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
  const mes = Number(valor.slice(5, 7));
  const ano = valor.slice(0, 4);
  return mes >= 1 && mes <= 12 ? `${(idioma === 'pt' ? MESES_PT : MESES_EN)[mes - 1]} ${ano}` : valor;
}

function mapearArtigo(a: ArtigoApi): BlogPost {
  return {
    slug: a.slug,
    title: a.titulo,
    titleEn: a.tituloEn ?? undefined,
    excerpt: a.resumo,
    excerptEn: a.resumoEn ?? undefined,
    date: formatarDataSite(a.data, 'pt'),
    dateEn: formatarDataSite(a.dataEn ?? a.data, 'en'),
    image: a.imagem,
    category: a.categoria,
    categoryEn: a.categoriaEn ?? undefined,
    body: Array.isArray(a.corpo) ? a.corpo : [],
    bodyEn: Array.isArray(a.corpoEn) ? a.corpoEn : undefined,
    gallery: Array.isArray(a.galeria) ? a.galeria : [],
  };
}

function mapearProjeto(p: ProjetoApi): PortfolioCard {
  return {
    slug: p.slug,
    client: p.cliente,
    title: p.titulo,
    titleEn: p.tituloEn ?? undefined,
    image: p.imagem,
    category: p.categoria,
    categoryEn: p.categoriaEn ?? undefined,
    serviceId: p.servicoId ?? undefined,
    objective: p.objectivo,
    objectiveEn: p.objectivoEn ?? undefined,
    solution: Array.isArray(p.solucao) ? p.solucao : [],
    solutionEn: Array.isArray(p.solucaoEn) ? p.solucaoEn : undefined,
    gallery: Array.isArray(p.galeria) ? p.galeria : [],
  };
}

function mapearServico(s: ServicoApi): ServiceItem {
  return {
    id: s.slug,
    slug: s.slug,
    number: s.numero,
    title: s.titulo,
    titleEn: s.tituloEn ?? undefined,
    category: s.categoria,
    categoryEn: s.categoriaEn ?? undefined,
    description: s.descricao,
    descriptionEn: s.descricaoEn ?? undefined,
    items: Array.isArray(s.itens) ? s.itens : [],
    itemsEn: Array.isArray(s.itensEn) ? s.itensEn : undefined,
    accent: s.acento,
    image: s.imagem,
    href: s.href,
    needTitle: s.needTitle,
    needTitleEn: s.needTitleEn ?? undefined,
    needCategory: s.needCategory,
    needCategoryEn: s.needCategoryEn ?? undefined,
    serviceTitle: s.serviceTitle,
    serviceTitleEn: s.serviceTitleEn ?? undefined,
    subtitle: s.subtitulo,
  };
}

function mapearParceiro(p: ParceiroApi): Partner {
  return {
    slug: p.slug,
    name: p.nome,
    logo: p.logo,
    url: p.url,
    category: p.categoria,
    categoryEn: p.categoriaEn ?? undefined,
    description: p.descricao,
    descriptionEn: p.descricaoEn ?? undefined,
    contactEmail: p.contactEmail,
    contactPhone: p.contactPhone,
  };
}

export async function fetchServicos(): Promise<ServiceItem[]> {
  const { reachable, dados } = await getJson<{ dados: ServicoApi[] }>(`${base}/api/v1/publico/conteudos/servicos`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return SERVICES;
  return dados.dados.map(mapearServico);
}

export async function fetchParceiros(): Promise<Partner[]> {
  const { reachable, dados } = await getJson<{ dados: ParceiroApi[] }>(`${base}/api/v1/publico/conteudos/parceiros`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return PARTNERS;
  return dados.dados.map(mapearParceiro);
}

export async function fetchArtigos(): Promise<BlogPost[]> {
  const { reachable, dados } = await getJson<{ dados: ArtigoApi[] }>(`${base}/api/v1/publico/conteudos/artigos`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return BLOG_POSTS;
  return dados.dados.map(mapearArtigo);
}

export async function fetchArtigo(slug: string): Promise<BlogPost | null> {
  const { reachable, dados } = await getJson<{ dados: ArtigoApi }>(`${base}/api/v1/publico/conteudos/artigos/${encodeURIComponent(slug)}`);
  if (dados?.dados) return mapearArtigo(dados.dados);
  return reachable ? null : BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}

export async function fetchProjetos(): Promise<PortfolioCard[]> {
  const { reachable, dados } = await getJson<{ dados: ProjetoApi[] }>(`${base}/api/v1/publico/conteudos/projetos`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return PROJECTS;
  return dados.dados.map(mapearProjeto);
}

export async function fetchProjeto(slug: string): Promise<PortfolioCard | null> {
  const { reachable, dados } = await getJson<{ dados: ProjetoApi }>(`${base}/api/v1/publico/conteudos/projetos/${encodeURIComponent(slug)}`);
  if (dados?.dados) return mapearProjeto(dados.dados);
  return reachable ? null : PROJECTS.find((p) => p.slug === slug) ?? null;
}

export type TextoPaginaApi = {
  chave: string;
  pagina: string;
  titulo: string;
  tituloEn?: string | null;
  subtitulo?: string | null;
  subtituloEn?: string | null;
  texto?: string | null;
  textoEn?: string | null;
  itens?: string[] | null;
  itensEn?: string[] | null;
  imagem?: string | null;
};



export async function fetchArtigosPagina(opts: { limite?: number; cursor?: string } = {}): Promise<{ items: BlogPost[]; nextCursor: string | null }> {
  const qs = new URLSearchParams();
  if (opts.limite) qs.set('limite', String(opts.limite));
  if (opts.cursor) qs.set('cursor', opts.cursor);
  const { reachable, dados } = await getJson<{ dados: ArtigoApi[]; meta?: { proximoCursor?: string | null } }>(`${base}/api/v1/publico/conteudos/artigos${qs.toString() ? `?${qs}` : ''}`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return { items: [], nextCursor: null };
  return { items: dados.dados.map(mapearArtigo), nextCursor: dados.meta?.proximoCursor ?? null };
}

export async function fetchProjetosPagina(opts: { limite?: number; cursor?: string } = {}): Promise<{ items: PortfolioCard[]; nextCursor: string | null }> {
  const qs = new URLSearchParams();
  if (opts.limite) qs.set('limite', String(opts.limite));
  if (opts.cursor) qs.set('cursor', opts.cursor);
  const { reachable, dados } = await getJson<{ dados: ProjetoApi[]; meta?: { proximoCursor?: string | null } }>(`${base}/api/v1/publico/conteudos/projetos${qs.toString() ? `?${qs}` : ''}`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return { items: [], nextCursor: null };
  return { items: dados.dados.map(mapearProjeto), nextCursor: dados.meta?.proximoCursor ?? null };
}

export async function fetchServicosPagina(opts: { limite?: number; cursor?: string } = {}): Promise<{ items: ServiceItem[]; nextCursor: string | null }> {
  const qs = new URLSearchParams();
  if (opts.limite) qs.set('limite', String(opts.limite));
  if (opts.cursor) qs.set('cursor', opts.cursor);
  const { reachable, dados } = await getJson<{ dados: ServicoApi[]; meta?: { proximoCursor?: string | null } }>(`${base}/api/v1/publico/conteudos/servicos${qs.toString() ? `?${qs}` : ''}`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return { items: [], nextCursor: null };
  return { items: dados.dados.map(mapearServico), nextCursor: dados.meta?.proximoCursor ?? null };
}

export async function fetchParceirosPagina(opts: { limite?: number; cursor?: string } = {}): Promise<{ items: Partner[]; nextCursor: string | null }> {
  const qs = new URLSearchParams();
  if (opts.limite) qs.set('limite', String(opts.limite));
  if (opts.cursor) qs.set('cursor', opts.cursor);
  const { reachable, dados } = await getJson<{ dados: ParceiroApi[]; meta?: { proximoCursor?: string | null } }>(`${base}/api/v1/publico/conteudos/parceiros${qs.toString() ? `?${qs}` : ''}`);
  if (!reachable || !dados || !Array.isArray(dados.dados)) return { items: [], nextCursor: null };
  return { items: dados.dados.map(mapearParceiro), nextCursor: dados.meta?.proximoCursor ?? null };
}
export async function fetchTextos(): Promise<TextoPaginaApi[]> {
  const { dados } = await getJson<{ dados: TextoPaginaApi[] }>(`${base}/api/v1/publico/conteudos/textos`);
  return Array.isArray(dados?.dados) ? dados.dados : [];
}

export type PaginaPublicada = {
  pagina: string;
  publicado: import('./editor-types').EditorRascunho | null;
};

/** Carga no servidor com timeout curto para não bloquear a Home se a API adormecer. */
export async function fetchPaginaPublicada(pagina: string, timeoutMs = 2500): Promise<PaginaPublicada | null> {
  const url = `${base}/api/v1/publico/conteudos/paginas/${encodeURIComponent(pagina)}`;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as { dados?: PaginaPublicada };
    return json?.dados ?? null;
  } catch {
    return null;
  }
}
