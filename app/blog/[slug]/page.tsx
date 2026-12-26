import { fetchArtigo, fetchArtigos } from '../../lib/cms';
import BlogDetailClient from './BlogDetailClient';

type BlogPostPageProps = {
  params: {
    slug: string;
  };
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await fetchArtigo(slug);

  if (!post) {
    return {
      title: 'Artigo | Gráfica Viva',
      description: 'Artigos sobre impressão, branding e digital da Gráfica Viva.',
    };
  }

  return {
    title: `${post.title} | Gráfica Viva`,
    description: post.excerpt,
    openGraph: {
      title: `${post.title} | Gráfica Viva`,
      description: post.excerpt,
      images: [{ url: post.image }],
      type: 'article',
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const posts = await fetchArtigos();
  const post = posts.find((item) => item.slug === slug);
  const currentIndex = posts.findIndex((item) => item.slug === slug);
  const previousPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  if (!post) {
    return <BlogDetailClient post={null} relatedPosts={[]} previousPost={null} nextPost={null} notFound />;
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
    />
  );
}
