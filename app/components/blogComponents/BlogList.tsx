'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Pencil } from 'lucide-react';
import { localizeBlogPost, type BlogPost } from '../../data/blog';
import { fetchArtigosPagina } from '../../lib/cms';
import { EstadoConteudo } from '../EstadoConteudo';
import { SkeletonBlogDestaque, SkeletonListaBlog } from '../Skeletons';
import MediaReveal from '../MediaReveal';
import ImagemComFallback from '../ImagemComFallback';
import PlaceholderImagem from '../editor/PlaceholderImagem';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';

const BLOG_HERO_VIDEO = '/videos/blog.mp4';

export default function BlogList() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const [basePosts, setBasePosts] = useState<BlogPost[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'sucesso' | 'vazio' | 'erro'>('carregando');
  const [cursor, setCursor] = useState<string | null>(null);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const carregar = async (c?: string | null, append = false) => {
    if (append) setACarregarMais(true); else setEstado('carregando');
    try {
      const r = await fetchArtigosPagina({ limite: 7, cursor: c ?? undefined });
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

  const posts = basePosts.map((p) => {
    const loc = localizeBlogPost(p, locale);
    const imgOverride = editor?.obterImagemRegisto('artigos', p.slug, 'imagem');
    const imagem = imgOverride === null ? '' : (imgOverride || loc.image);
    const titulo = editor?.obterCampoRegisto('artigos', p.slug, locale === 'en' ? 'tituloEn' : 'titulo') ?? loc.title;
    const resumo = editor?.obterCampoRegisto('artigos', p.slug, locale === 'en' ? 'resumoEn' : 'resumo') ?? loc.excerpt;
    const categoria = editor?.obterCampoRegisto('artigos', p.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? loc.category;
    const data = editor?.obterCampoRegisto('artigos', p.slug, locale === 'en' ? 'dataEn' : 'data') ?? loc.date;
    return { ...loc, title: titulo, excerpt: resumo, category: categoria, date: data, image: imagem, _original: p };
  });

  const categories = Array.from(new Set(basePosts.map((p) => p.category)));
  const filteredPosts = activeCategory ? posts.filter((post) => post._original.category === activeCategory) : posts;
  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);
  const postsVisiveis = remainingPosts;
  const temMais = !!cursor;

  function abrirImagem(post: (typeof posts)[number], el: HTMLElement) {
    editor?.seleccionarImagemRegisto('artigos', post.slug, 'imagem', `Artigo › ${post.title}`, el, post._original.image || null);
  }
  function abrirTexto(post: (typeof posts)[number], el: HTMLElement) {
    editor?.seleccionarTextoRegisto('artigos', post.slug, `Artigo › ${post._original.title}`, el, {
      titulo: post._original.title,
      tituloEn: post._original.titleEn ?? '',
      resumo: post._original.excerpt,
      resumoEn: post._original.excerptEn ?? '',
      categoria: post._original.category,
      categoriaEn: post._original.categoryEn ?? '',
      data: post._original.date,
      dataEn: post._original.dateEn ?? '',
      corpo: (post._original.body ?? []).join('\n\n'),
      corpoEn: (post._original.bodyEn ?? []).join('\n\n'),
    });
  }

  return (
    <>
      <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center">
          <button
            onClick={() => setActiveCategory(null)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              activeCategory === null ? 'bg-black text-white' : 'bg-black/5 text-black/70 hover:bg-black/10'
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
                  activeCategory === category ? 'bg-black text-white' : 'bg-black/5 text-black/70 hover:bg-black/10'
                }`}
              >
                {label}
              </button>
            );
          })}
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
          <section className="relative w-full bg-amber-50 pb-6 sm:px-6 sm:pb-16 lg:px-10 lg:pb-24">
            <div className="mx-auto max-w-7xl">
              {(() => {
                const videoCampo = editor?.obterImagem('pages.blog.featuredVideo');
                const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
                const videoAtivo = modoEmbutido ? undefined : (videoUrlOverride === null ? undefined : (videoUrlOverride || BLOG_HERO_VIDEO));
                const inner = (
                  <>
                    <div className="relative aspect-[4/5] min-h-[420px] w-full sm:aspect-[21/9] sm:min-h-0">
                      {featuredPost.image ? (
                        <MediaReveal poster={featuredPost.image} alt={featuredPost.title} priority videoSrc={modoEdicao ? undefined : videoAtivo} />
                      ) : (
                        <div className="absolute inset-0 bg-stone-200"><PlaceholderImagem modoEdicao={modoEdicao} /></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      {modoEdicao && (
                        <>
                          <button
                            type="button"
                            data-editor-allow="true"
                            aria-label={`Editar imagem de ${featuredPost.title}`}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirImagem(featuredPost, e.currentTarget as HTMLElement); }}
                            className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                            title="Editar imagem do artigo em destaque"
                          />
                          <button
                            type="button"
                            data-editor-allow="true"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.blog.featuredVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || BLOG_HERO_VIDEO)); }}
                            className="absolute right-4 top-4 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white"
                          >
                            Editar vídeo de fundo
                          </button>
                        </>
                      )}
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-6 sm:px-6 sm:pb-8 lg:px-10 lg:pb-12">
                      <div className="max-w-4xl sm:mx-auto">
                        <p className="text-[11px] font-semibold tracking-widest text-white/75 sm:text-xs">[{featuredPost.category}]</p>
                        <h2 className="mt-3 max-w-[18ch] text-[2rem] font-extrabold leading-[1.05] text-white sm:max-w-none sm:text-3xl lg:text-4xl">{featuredPost.title}</h2>
                        <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-white/82 sm:max-w-2xl sm:text-base lg:text-lg">{featuredPost.excerpt}</p>
                        <p className="mt-4 text-[11px] text-white/60 sm:text-xs">{featuredPost.date}</p>
                        {modoEdicao && (
                          <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(featuredPost, e.currentTarget as HTMLElement); }} className="pointer-events-auto mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-black/30 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/50">
                            <Pencil className="h-3 w-3" /> Editar texto
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                );
                return modoEdicao ? (
                  <div className="group relative block overflow-hidden rounded-sm">{inner}</div>
                ) : (
                  <Link href={`/blog/${featuredPost.slug}`} className="group relative block overflow-hidden rounded-sm">{inner}</Link>
                );
              })()}
            </div>
          </section>
        )}

        {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && remainingPosts.length > 0 && (
          <section className="relative w-full bg-amber-50 px-0 pb-24 sm:px-6 lg:px-10 lg:pb-32">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {postsVisiveis.map((post) => {
                const card = (
                  <>
                    <div className="relative aspect-[4/3] w-full overflow-hidden sm:rounded-sm">
                      {post.image ? (
                        <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                      ) : (
                        <PlaceholderImagem modoEdicao={modoEdicao} className="absolute inset-0 h-full w-full" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                        <p className="text-xs font-semibold tracking-widest text-white/70">[{post.category}]</p>
                        <p className="mt-1 text-sm font-semibold text-white sm:text-base">{post.title}</p>
                      </div>
                      {modoEdicao && (
                        <button type="button" data-editor-allow="true" aria-label={`Editar imagem de ${post.title}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirImagem(post, e.currentTarget as HTMLElement); }} className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70" title="Editar imagem" />
                      )}
                    </div>
                    <div className="mt-4 px-5 sm:px-0">
                      <p className="text-sm leading-relaxed text-black/60">{post.excerpt}</p>
                      <p className="mt-2 text-xs text-black/60">{post.date}</p>
                      {modoEdicao && (
                        <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(post, e.currentTarget as HTMLElement); }} className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5">
                          <Pencil className="h-3 w-3" /> Editar texto
                        </button>
                      )}
                    </div>
                  </>
                );
                return modoEdicao ? (
                  <div key={post.slug} className="group block">{card}</div>
                ) : (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">{card}</Link>
                );
              })}
            </div>
            {temMais && (
              <div ref={sentinelRef} className="mt-10">
                {aCarregarMais && <SkeletonListaBlog qtd={3} />}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
