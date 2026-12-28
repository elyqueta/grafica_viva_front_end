"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { localizeBlogPost, type BlogPost } from "../data/blog";
import { fetchArtigosPagina } from "../lib/cms";
import { EstadoConteudo } from "../components/EstadoConteudo";
import { SkeletonBlogDestaque, SkeletonListaBlog } from "../components/Skeletons";
import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import PageShell from "../components/homeComponents/PageShell";
import MediaReveal from "../components/MediaReveal";
import { useI18n } from "../lib/LanguageContext";

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const BLOG_HERO_VIDEO = '/videos/blog.mp4';

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { t, locale } = useI18n();
  const [basePosts, setBasePosts] = useState<BlogPost[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'sucesso' | 'vazio' | 'erro'>('carregando');
  const [cursor, setCursor] = useState<string | null>(null);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const carregar = async (c?: string | null, append = false) => {
    if (append) setACarregarMais(true); else setEstado('carregando');
    try {
      const r = await fetchArtigosPagina({ limite: 6, cursor: c ?? undefined });
      setBasePosts((prev) => append ? [...prev, ...r.items] : r.items);
      setCursor(r.nextCursor);
      if (!append && r.items.length === 0) setEstado('vazio'); else setEstado('sucesso');
    } catch {
      if (!append) setEstado('erro');
    } finally {
      setACarregarMais(false);
    }
  };

  useEffect(() => { void carregar(); }, []);
  useEffect(() => {
    if (!cursor || aCarregarMais) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => { if (entries[0]?.isIntersecting) void carregar(cursor, true); }, { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cursor, aCarregarMais]);

  const recarregar = () => { void carregar(); };
  const posts = basePosts.map((p) => localizeBlogPost(p, locale));
  const categories = Array.from(new Set(basePosts.map((p) => p.category)));

  const filteredPosts = activeCategory
    ? posts.filter((post) => post.category === activeCategory)
    : posts;

  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);
  const postsVisiveis = remainingPosts;
  const temMais = !!cursor;

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50 px-6 pt-36 lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-widest text-black/40">
            {t.pages.blog.label}
          </p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">
            {t.pages.blog.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-black/60 sm:text-lg">
            {t.pages.blog.subtitle}
          </p>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              activeCategory === null
                ? "bg-black text-white"
                : "bg-black/5 text-black/70 hover:bg-black/10"
            }`}
          >
            {t.pages.blog.all}
          </button>
          {categories.map((category) => {
            const label = locale === 'en' ? (basePosts.find((p) => p.category === category)?.categoryEn ?? category) : category;
            return (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                activeCategory === category
                  ? "bg-black text-white"
                  : "bg-black/5 text-black/70 hover:bg-black/10"
              }`}
            >
              {label}
            </button>
          );})}
        </div>
      </section>

      <div key={activeCategory ?? 'all'} className="fade-up-soft">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {estado === 'carregando' && (
          <div className="space-y-10 pb-16">
            <SkeletonBlogDestaque />
            <SkeletonListaBlog qtd={6} />
          </div>
        )}
        {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os artigos" mensagem="Ocorreu um problema ao ligar à base de conteúdos. Tente novamente." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
        {estado === 'vazio' && <EstadoConteudo estado="vazio" titulo="Ainda não há artigos publicados" mensagem="Quando houver artigos no blog, eles vão aparecer aqui." />}

      </div>
      {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && featuredPost && (
        <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
          <div className="mx-auto max-w-7xl">
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group relative block overflow-hidden rounded-sm"
            >
              <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
                <MediaReveal
                  poster={featuredPost.image}
                  alt={featuredPost.title}
                  priority
                  videoSrc={BLOG_HERO_VIDEO}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 px-6 pb-8 lg:px-10 lg:pb-12">
                <div className="mx-auto max-w-4xl">
                  <p className="text-xs font-semibold tracking-widest text-white/70">
                    [{locale === 'en' ? (featuredPost.categoryEn ?? featuredPost.category) : featuredPost.category}]
                  </p>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                    {featuredPost.title}
                  </h2>
                  <p className="mt-3 text-base text-white/80 sm:text-lg">
                    {featuredPost.excerpt}
                  </p>
                  <p className="mt-3 text-xs text-white/60">{featuredPost.date}</p>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && remainingPosts.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {postsVisiveis.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group block"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                    <p className="text-xs font-semibold tracking-widest text-white/70">
                      [{post.category}]
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white sm:text-base">
                      {post.title}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm leading-relaxed text-black/60">
                    {post.excerpt}
                  </p>
                  <p className="mt-2 text-xs text-black/40">{post.date}</p>
                </div>
              </Link>
            ))}
          </div>
          {temMais && (
            <div ref={sentinelRef} className="mt-10">
              {aCarregarMais && <SkeletonListaBlog qtd={3} />}
            </div>
          )}
        </section>
      )}
      </div>
    </PageShell>
  );
}
