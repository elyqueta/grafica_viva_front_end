import { BLOG_POSTS, type BlogPost } from '../data/blog';
import { PROJECTS, type PortfolioCard } from '../data/portfolio';

const base = '';

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchArtigos(): Promise<BlogPost[]> {
  const data = await getJson<{ dados: any[] }>(`${base}/api/v1/publico/conteudos/artigos`);
  const items = data?.dados;
  if (!Array.isArray(items) || items.length === 0) return BLOG_POSTS;
  return items.map((a) => ({
    slug: a.slug,
    title: a.titulo,
    titleEn: a.tituloEn ?? undefined,
    excerpt: a.resumo,
    excerptEn: a.resumoEn ?? undefined,
    date: a.data,
    dateEn: a.dataEn ?? undefined,
    image: a.imagem,
    category: a.categoria,
    categoryEn: a.categoriaEn ?? undefined,
    body: Array.isArray(a.corpo) ? a.corpo : [],
    bodyEn: Array.isArray(a.corpoEn) ? a.corpoEn : undefined,
    gallery: Array.isArray(a.galeria) ? a.galeria : [],
  }));
}

export async function fetchArtigo(slug: string): Promise<BlogPost | null> {
  const data = await getJson<{ dados: any }>(`${base}/api/v1/publico/conteudos/artigos/${encodeURIComponent(slug)}`);
  const a = data?.dados;
  if (!a) return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  return {
    slug: a.slug,
    title: a.titulo,
    titleEn: a.tituloEn ?? undefined,
    excerpt: a.resumo,
    excerptEn: a.resumoEn ?? undefined,
    date: a.data,
    dateEn: a.dataEn ?? undefined,
    image: a.imagem,
    category: a.categoria,
    categoryEn: a.categoriaEn ?? undefined,
    body: Array.isArray(a.corpo) ? a.corpo : [],
    bodyEn: Array.isArray(a.corpoEn) ? a.corpoEn : undefined,
    gallery: Array.isArray(a.galeria) ? a.galeria : [],
  };
}

export async function fetchProjetos(): Promise<PortfolioCard[]> {
  const data = await getJson<{ dados: any[] }>(`${base}/api/v1/publico/conteudos/projetos`);
  const items = data?.dados;
  if (!Array.isArray(items) || items.length === 0) return PROJECTS;
  return items.map((p) => ({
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
  }));
}

export async function fetchProjeto(slug: string): Promise<PortfolioCard | null> {
  const data = await getJson<{ dados: any }>(`${base}/api/v1/publico/conteudos/projetos/${encodeURIComponent(slug)}`);
  const p = data?.dados;
  if (!p) return PROJECTS.find((x) => x.slug === slug) ?? null;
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
