import { BLOG_POSTS } from '../../data/blog';
import BlogDetailClient from './BlogDetailClient';

type BlogPostPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);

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
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  const currentIndex = BLOG_POSTS.findIndex((item) => item.slug === slug);
  const previousPost = currentIndex > 0 ? BLOG_POSTS[currentIndex - 1] : null;
  const nextPost = currentIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[currentIndex + 1] : null;

  if (!post) {
    return <BlogDetailClient post={null} relatedPosts={[]} previousPost={null} nextPost={null} notFound />;
  }

  const relatedPosts = BLOG_POSTS.filter(
    (item) => item.slug !== post.slug && item.category === post.category,
  );
  const fallbackRelated = BLOG_POSTS.filter(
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
