import type { Metadata } from 'next';
import { fetchArtigo, fetchArtigos, fetchPaginaPublicada } from '../../lib/cms';
import { criarMetadata } from '../../lib/seo';
import BlogDetailClient from './BlogDetailClient';

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ editar?: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchArtigo(slug);

  if (!post) {
    return criarMetadata({
      title: 'Artigo',
      description: 'Artigos sobre impressão, branding e digital da Gráfica Viva.',
      path: `/blog/${slug}`,
    });
  }

  return criarMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.image || '/og.png',
  });
}

export default async function BlogPostPage({ params, searchParams }: BlogPostPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const [posts, dadosPagina] = await Promise.all([fetchArtigos(), fetchPaginaPublicada('blog-detalhe')]);
  const post = posts.find((item) => item.slug === slug);
  const currentIndex = posts.findIndex((item) => item.slug === slug);
  const previousPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  if (!post) {
    return <BlogDetailClient post={null} relatedPosts={[]} previousPost={null} nextPost={null} notFound publicado={dadosPagina?.publicado ?? null} modoEmbutidoInicial={sp?.editar === '1'} />;
  }

  const relatedPosts = posts.filter(
    (item) => item.slug !== post.slug && item.category === post.category,
  );
  const fallbackRelated = posts.filter(
    (item) => item.slug !== post.slug && !relatedPosts.includes(item),
  );
  const finalRelated = relatedPosts.length > 0 ? relatedPosts.slice(0, 3) : fallbackRelated.slice(0, 3);

  return (
    <BlogDetailClient
      post={post}
      relatedPosts={finalRelated}
      previousPost={previousPost}
      nextPost={nextPost}
      publicado={dadosPagina?.publicado ?? null}
      modoEmbutidoInicial={sp?.editar === '1'}
    />
  );
}
