import { fetchPaginaPublicada } from '../lib/cms';
import BlogPageClient from '../components/blogComponents/BlogPageClient';

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('blog');
  return <BlogPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
