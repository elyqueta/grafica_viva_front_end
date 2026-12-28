'use client';

import Link from 'next/link';
import { Pencil } from 'lucide-react';
import ImagemComFallback from '../../components/ImagemComFallback';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import MediaReveal from '../../components/MediaReveal';
import GaleriaImagens from '../../components/GaleriaImagens';
import AccordionGallery from '../../components/AccordionGallery/AccordionGallery';
import { ORCAMENTO_LINK } from '../../lib/constants';
import { useI18n } from '../../lib/LanguageContext';
import { localizeBlogPost, type BlogPost } from '../../data/blog';
import SplashCursor from '../../components/SplashCursor/SplashCursor';
import { ContentProvider, useEditor } from '../../components/editor/ContentProvider';
import EditableText from '../../components/editor/EditableText';
import PlaceholderImagem from '../../components/editor/PlaceholderImagem';
import type { EditorRascunho } from '../../lib/editor-types';

type Props = {
  post: BlogPost | null;
  relatedPosts: BlogPost[];
  previousPost: BlogPost | null;
  nextPost: BlogPost | null;
  notFound?: boolean;
  publicado: EditorRascunho | null;
  modoEmbutidoInicial?: boolean;
};

function Conteudo({ post, relatedPosts, previousPost, nextPost, notFound }: Omit<Props, 'publicado' | 'modoEmbutidoInicial'>) {
  const { locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const pBase = post ? localizeBlogPost(post, locale) : null;
  const p = pBase && post ? (() => {
    const imgOverride = editor?.obterImagemRegisto('artigos', post.slug, 'imagem');
    const imagem = imgOverride === null ? '' : (imgOverride || pBase.image);
    const titulo = editor?.obterCampoRegisto('artigos', post.slug, locale === 'en' ? 'tituloEn' : 'titulo') ?? pBase.title;
    const resumo = editor?.obterCampoRegisto('artigos', post.slug, locale === 'en' ? 'resumoEn' : 'resumo') ?? pBase.excerpt;
    const categoria = editor?.obterCampoRegisto('artigos', post.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? pBase.category;
    const data = editor?.obterCampoRegisto('artigos', post.slug, locale === 'en' ? 'dataEn' : 'data') ?? pBase.date;
    const corpoRaw = editor?.obterCampoRegisto('artigos', post.slug, locale === 'en' ? 'corpoEn' : 'corpo');
    const body = typeof corpoRaw === 'string'
      ? corpoRaw.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)
      : pBase.body;
    const galeriaRaw = editor?.obterCampoRegisto('artigos', post.slug, 'galeria');
    let gallery = pBase.gallery;
    if (typeof galeriaRaw === 'string') {
      try { const arr = JSON.parse(galeriaRaw); if (Array.isArray(arr)) gallery = arr.filter((x) => typeof x === 'string' && x.trim()); } catch {}
    }
    return { ...pBase, title: titulo, excerpt: resumo, category: categoria, date: data, image: imagem, body: body.length > 0 ? body : pBase.body, gallery };
  })() : null;

  const related = relatedPosts.map((item) => localizeBlogPost(item, locale));
  const prev = previousPost ? localizeBlogPost(previousPost, locale) : null;
  const next = nextPost ? localizeBlogPost(nextPost, locale) : null;
  const copy = locale === 'en' ? {
    notFoundTitle: 'Article not found',
    notFoundDesc: 'The article you are looking for does not exist or was removed.',
    notFoundCta: 'View all articles',
    gallery: '[gallery]',
    related: '[related articles]',
    keepReading: 'Keep reading',
    ctaTitle: 'Already know what you need?',
    ctaSubtitle: 'Talk to us and request a quote for your next project.',
    quote: 'Request a quote',
    prev: 'Previous article',
    next: 'Next article',
  } : {
    notFoundTitle: 'Artigo não encontrado',
    notFoundDesc: 'O artigo que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os artigos',
    gallery: '[galeria]',
    related: '[artigos relacionados]',
    keepReading: 'Continuar a ler',
    ctaTitle: 'Já sabe do que precisa?',
    ctaSubtitle: 'Fale connosco e peça um orçamento para o seu próximo projecto.',
    quote: 'Pedir orçamento',
    prev: 'Artigo anterior',
    next: 'Artigo seguinte',
  };

  function abrirTextoArtigo(el: HTMLElement) {
    if (!post) return;
    editor?.seleccionarTextoRegisto('artigos', post.slug, `Artigo › ${post.title}`, el, {
      titulo: post.title,
      tituloEn: post.titleEn ?? '',
      resumo: post.excerpt,
      resumoEn: post.excerptEn ?? '',
      categoria: post.category,
      categoriaEn: post.categoryEn ?? '',
      data: post.date,
      dataEn: post.dateEn ?? '',
      corpo: (post.body ?? []).join('\n\n'),
      corpoEn: (post.bodyEn ?? []).join('\n\n'),
    });
  }
  function abrirImagemArtigo(el: HTMLElement) {
    if (!post) return;
    editor?.seleccionarImagemRegisto('artigos', post.slug, 'imagem', `Artigo › ${post.title}`, el, post.image || null);
  }

  if (notFound || !p || !post) {
    return (
      <PageShell footer={<Footer />}>
        <Navbar />
        <section className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">{copy.notFoundTitle}</h2>
            <p className="mt-4 text-base text-black/60 sm:text-lg">{copy.notFoundDesc}</p>
            <Link href="/blog" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.notFoundCta}
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  const videoCampo = editor?.obterImagem('pages.blogDetail.heroVideo');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const videoAtivo = modoEmbutido ? undefined : (videoUrlOverride === null ? undefined : (videoUrlOverride || '/videos/blog-individual.mp4'));

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          {p.image ? (
            <MediaReveal poster={p.image} alt={p.title} priority videoSrc={modoEdicao ? undefined : videoAtivo} className="absolute inset-0" />
          ) : (
            <div className="absolute inset-0 bg-stone-200"><PlaceholderImagem modoEdicao={modoEdicao} /></div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
          {modoEdicao && (
            <>
              <button type="button" data-editor-allow="true" aria-label={`Editar imagem de ${p.title}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirImagemArtigo(e.currentTarget as HTMLElement); }} className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70" title="Editar imagem do artigo" />
              <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.blogDetail.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || '/videos/blog-individual.mp4')); }} className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white sm:top-32 lg:right-6 lg:top-36">Editar vídeo de fundo</button>
            </>
          )}
          <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 px-6 pb-10 lg:px-10 lg:pb-16`}>
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">[{p.category}]</p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{p.title}</h1>
              <p className="mt-2 text-base text-white/70 sm:text-lg">{p.date}</p>
              {modoEdicao && (
                <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTextoArtigo(e.currentTarget as HTMLElement); }} className="pointer-events-auto mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-black/30 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/50">
                  <Pencil className="h-3 w-3" /> Editar texto do artigo
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-3xl">
          {modoEdicao ? (
            <button type="button" data-editor-allow="true" onClick={(e) => abrirTextoArtigo(e.currentTarget as HTMLElement)} className="block w-full cursor-pointer rounded-sm text-left ring-1 ring-dashed ring-black/10 ring-offset-4 ring-offset-amber-50 hover:ring-rose-600/60">
              <p className="text-base leading-relaxed text-black/70 sm:text-lg">{p.excerpt}</p>
            </button>
          ) : (
            <p className="text-base leading-relaxed text-black/70 sm:text-lg">{p.excerpt}</p>
          )}
          <div className="mt-12 space-y-8">
            {p.body.map((paragraph, idx) => (
              modoEdicao ? (
                <button key={`${idx}-${paragraph.slice(0, 24)}`} type="button" data-editor-allow="true" onClick={(e) => abrirTextoArtigo(e.currentTarget as HTMLElement)} className="block w-full cursor-pointer rounded-sm text-left ring-1 ring-dashed ring-black/10 ring-offset-4 ring-offset-amber-50 hover:ring-rose-600/60">
                  <p className="text-base leading-relaxed text-black/80 sm:text-lg">{paragraph}</p>
                </button>
              ) : (
                <p key={`${idx}-${paragraph.slice(0, 24)}`} className="text-base leading-relaxed text-black/80 sm:text-lg">{paragraph}</p>
              )
            ))}
          </div>
        </div>
      </section>

      {(p.gallery.length > 0 || modoEdicao) && (
        <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
          <div className="mx-auto max-w-7xl">
            <EditableText id="pages.blogDetail.gallery" as="p" className="text-xs font-semibold tracking-widest text-black/40">{copy.gallery}</EditableText>
            <div className="mt-6">
              {modoEdicao ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {p.gallery.map((img, idx) => (
                      <div key={`${img.src}-${idx}`} className="overflow-hidden rounded-sm border border-black/10 bg-white">
                        <button type="button" data-editor-allow="true" onClick={(e) => { if (!post) return; editor?.seleccionarImagemRegisto('artigos', post.slug, 'galeria', `Galeria do artigo › imagem ${idx + 1}`, e.currentTarget as HTMLElement, img.src, idx, post.gallery ?? []); }} className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-stone-100 text-left">
                          <ImagemComFallback src={img.src} alt={img.legenda || p.title} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/35">
                            <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-black opacity-0 shadow-sm transition-opacity group-hover:opacity-100">Substituir imagem</span>
                          </div>
                        </button>
                        <div className="space-y-2 p-3">
                          <input type="text" data-editor-allow="true" value={img.legenda ?? ''} onChange={(e) => { if (!post) return; const atual = p.gallery.map((g) => ({ ...g })); atual[idx] = { ...atual[idx], legenda: e.target.value }; editor?.actualizarCampoRegisto('artigos', post.slug, 'galeria', JSON.stringify(atual)); }} placeholder="Epígrafe (PT)" className="w-full rounded-sm border border-black/15 px-3 py-2 text-sm text-black outline-none focus:border-rose-400" />
                          <input type="text" data-editor-allow="true" value={img.legendaEn ?? ''} onChange={(e) => { if (!post) return; const atual = p.gallery.map((g) => ({ ...g })); atual[idx] = { ...atual[idx], legendaEn: e.target.value }; editor?.actualizarCampoRegisto('artigos', post.slug, 'galeria', JSON.stringify(atual)); }} placeholder="Caption (EN)" className="w-full rounded-sm border border-black/15 px-3 py-2 text-sm text-black outline-none focus:border-rose-400" />
                          <button type="button" data-editor-allow="true" onClick={() => { if (!post) return; const atual = p.gallery.filter((_, i) => i !== idx); editor?.actualizarCampoRegisto('artigos', post.slug, 'galeria', JSON.stringify(atual)); }} className="cursor-pointer text-xs font-semibold text-rose-700 hover:text-rose-800">Remover imagem</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black/75 hover:bg-black/5">
                    + Adicionar imagem
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" data-editor-allow="true" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (!file || !post) return;
                      const form = new FormData();
                      form.append('ficheiro', file);
                      try {
                        const res = await fetch('/api/v1/conteudos/imagens', { method: 'POST', credentials: 'include', body: form });
                        const json = await res.json();
                        const url = json?.dados?.url as string | undefined;
                        if (!url) return;
                        const atual = [...p.gallery.map((g) => ({ ...g })), { src: url }];
                        editor?.actualizarCampoRegisto('artigos', post.slug, 'galeria', JSON.stringify(atual));
                      } catch {}
                    }} />
                  </label>
                </div>
              ) : (
                <GaleriaImagens imagens={p.gallery.map((img) => ({ src: img.src, alt: img.legenda || p.title, legenda: locale === 'en' ? (img.legendaEn || img.legenda) : (img.legenda || img.legendaEn) }))} />
              )}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <EditableText id="pages.blogDetail.related" as="p" className="text-xs font-semibold tracking-widest text-black/40">{copy.related}</EditableText>
            <EditableText id="pages.blogDetail.keepReading" as="h2" className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.keepReading}</EditableText>

            <div className="mt-8 hidden md:block">
              <AccordionGallery
                items={related.map((r) => ({
                  image: r.image,
                  label: r.title,
                  subtitle: `${locale === 'en' ? (r.dateEn ?? r.date) : r.date} · ${locale === 'en' ? (r.categoryEn ?? r.category) : r.category}`,
                  alt: r.title,
                  link: `/blog/${r.slug}`,
                }))}
                defaultIndex={0}
                expandRatio={0.52}
                trigger="hover"
                overlayColor="#0b0b0c"
                accentColor="#e11d48"
                height={420}
                radius={4}
                gap={10}
                grayscale={true}
                showLabels={true}
              />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:hidden">
              {related.map((item) => (
                <Link key={item.slug} href={`/blog/${item.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
                    <ImagemComFallback src={item.image} alt={item.title} fill sizes="(min-width: 640px) 45vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                      <p className="text-xs font-semibold tracking-widest text-white/70">[{locale === 'en' ? (item.categoryEn ?? item.category) : item.category}]</p>
                      <p className="mt-1 text-sm font-semibold text-white sm:text-base">{item.title}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-black/60">{locale === 'en' ? (item.dateEn ?? item.date) : item.date}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <EditableText id="pages.blogDetail.ctaTitle" as="h2" className="text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{copy.ctaTitle}</EditableText>
          <EditableText id="pages.blogDetail.ctaSubtitle" as="p" className="mt-6 text-base text-black/60 sm:text-lg">{copy.ctaSubtitle}</EditableText>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={ORCAMENTO_LINK} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <EditableText id="pages.blogDetail.quote" as="span" tipo="botao">{copy.quote}</EditableText>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default function BlogDetailClient(props: Props) {
  return (
    <ContentProvider pagina="blog-detalhe" publicado={props.publicado} modoEmbutidoInicial={!!props.modoEmbutidoInicial}>
      <Conteudo {...props} />
    </ContentProvider>
  );
}
