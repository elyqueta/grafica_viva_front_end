'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import MediaReveal from '../MediaReveal';
import { localizeProject, type PortfolioCard } from '../../data/portfolio';
import { fetchProjetosPagina } from '../../lib/cms';
import { EstadoConteudo } from '../EstadoConteudo';
import { SkeletonListaPortfolio } from '../Skeletons';
import { useI18n } from '../../lib/LanguageContext';
import SplashCursor from '../SplashCursor/SplashCursor';
import EditableText from '../editor/EditableText';
import { ContentProvider, useEditor } from '../editor/ContentProvider';
import PlaceholderImagem from '../editor/PlaceholderImagem';
import ImagemComFallback from '../ImagemComFallback';
import type { EditorRascunho } from '../../lib/editor-types';

const PORTFOLIO_HERO_VIDEO = '/videos/portfolio.mp4';
const PORTFOLIO_HERO_POSTER = 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80';

function PortfolioInner() {
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const [baseProjects, setBaseProjects] = useState<PortfolioCard[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'sucesso' | 'vazio' | 'erro'>('carregando');
  const [cursor, setCursor] = useState<string | null>(null);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const carregar = async (c?: string | null, append = false) => {
    if (append) setACarregarMais(true); else setEstado('carregando');
    try {
      const r = await fetchProjetosPagina({ limite: 6, cursor: c ?? undefined });
      setBaseProjects((prev) => append ? [...prev, ...r.items] : r.items);
      setCursor(r.nextCursor);
      setEstado((prev) => (append ? 'sucesso' : (r.items.length ? 'sucesso' : 'vazio')));
      if (!append && r.items.length === 0) setEstado('vazio');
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
  const projects = baseProjects.map((p) => {
    const localizado = localizeProject(p, locale);
    const img = editor?.obterImagemRegisto('projetos', p.slug, 'imagem');
    const titulo = editor?.obterCampoRegisto('projetos', p.slug, locale === 'en' ? 'tituloEn' : 'titulo') ?? localizado.title;
    const categoria = editor?.obterCampoRegisto('projetos', p.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? localizado.category;
    const cliente = editor?.obterCampoRegisto('projetos', p.slug, 'cliente') ?? localizado.client;
    return { ...localizado, title: titulo, category: categoria, client: cliente, image: img === null ? '' : (img || localizado.image) };
  });

  const temMais = !!cursor;
  const imagemHero = editor?.obterImagem('pages.portfolio.heroImage');
  const posterOverride = imagemHero && 'url' in imagemHero ? imagemHero.url : undefined;
  const posterFinal = posterOverride === null ? null : (posterOverride || PORTFOLIO_HERO_POSTER);
  const imagemFoiAlterada = posterOverride !== undefined;
  const videoCampo = editor?.obterImagem('pages.portfolio.heroVideo');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = imagemHero?.semVideo === true || (imagemFoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = modoEmbutido ? undefined : (semVideo ? undefined : (videoUrlOverride || PORTFOLIO_HERO_VIDEO));

  function abrirTexto(project: PortfolioCard, el: HTMLElement) {
    editor?.seleccionarTextoRegisto('projetos', project.slug, `Projecto › ${project.title}`, el, {
      titulo: editor?.obterCampoRegisto('projetos', project.slug, 'titulo') ?? project.title ?? '',
      tituloEn: editor?.obterCampoRegisto('projetos', project.slug, 'tituloEn') ?? project.titleEn ?? '',
      categoria: editor?.obterCampoRegisto('projetos', project.slug, 'categoria') ?? project.category ?? '',
      categoriaEn: editor?.obterCampoRegisto('projetos', project.slug, 'categoriaEn') ?? project.categoryEn ?? '',
      cliente: editor?.obterCampoRegisto('projetos', project.slug, 'cliente') ?? project.client ?? '',
      objectivo: editor?.obterCampoRegisto('projetos', project.slug, 'objectivo') ?? project.objective ?? '',
      objectivoEn: editor?.obterCampoRegisto('projetos', project.slug, 'objectivoEn') ?? project.objectiveEn ?? '',
    });
  }

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <div className="absolute inset-0">
            {posterFinal === null ? (
              <div className="absolute inset-0 bg-stone-200">
                <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                  const el = document.querySelector('[data-editor-image="pages.portfolio.heroImage"]') as HTMLElement | null;
                  if (el && editor) editor.seleccionar('pages.portfolio.heroImage', 'imagem', el, posterFinal ?? null);
                }} />
              </div>
            ) : (
              <MediaReveal poster={posterFinal} alt="Portfólio" priority videoSrc={videoAtivo} className="absolute inset-0" />
            )}
            {modoEdicao && (
              <>
                <button type="button" data-editor-allow="true" data-editor-image="pages.portfolio.heroImage" aria-label="Editar imagem de fundo do topo" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.portfolio.heroImage', 'imagem', e.currentTarget as HTMLElement, posterFinal ?? null); }} className="absolute inset-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70" title="Editar imagem de fundo" />
                <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.portfolio.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || PORTFOLIO_HERO_VIDEO)); }} className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white sm:top-32 lg:right-6 lg:top-36">Editar vídeo de fundo</button>
              </>
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
          <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <EditableText id="pages.portfolio.label" as="p" className="text-xs font-semibold tracking-widest text-white/70">{t.pages.portfolio.label}</EditableText>
              <EditableText id="pages.portfolio.title" as="h1" className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl" tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }} classNameTamanho="text-3xl sm:text-4xl lg:text-5xl">{t.pages.portfolio.title}</EditableText>
              <EditableText id="pages.portfolio.subtitle" as="p" className="mt-2 text-base text-white/80 sm:text-lg" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">{t.pages.portfolio.subtitle}</EditableText>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pt-16 pb-16 lg:px-10 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          {estado === 'carregando' && <SkeletonListaPortfolio qtd={6} />}
          {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os projectos" mensagem="Ocorreu um problema ao ligar à base de conteúdos." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
          {estado === 'vazio' && !modoEdicao && <EstadoConteudo estado="vazio" titulo="Ainda não há projectos publicados" mensagem="Quando houver projectos no portfólio, eles vão aparecer aqui." />}

          {estado !== 'carregando' && estado !== 'erro' && (estado !== 'vazio' || modoEdicao) && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const card = (
                <>
                  <ImagemComFallback
                    src={project.image || 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80'}
                    alt={project.title}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  {modoEdicao && (
                    <>
                      <button type="button" data-editor-allow="true" aria-label={`Editar imagem de ${project.title}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('projetos', project.slug, 'imagem', `Projecto › ${project.title}`, e.currentTarget as HTMLElement, baseProjects.find((p) => p.slug === project.slug)?.image ?? null); }} className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70" title="Editar imagem" />
                      <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); const base = baseProjects.find((p) => p.slug === project.slug); if (base) abrirTexto(base, e.currentTarget as HTMLElement); }} className="absolute right-3 top-3 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white/90 px-3 py-1.5 text-xs font-semibold text-black shadow-sm hover:bg-white">
                        <Pencil className="h-3 w-3" /> Editar texto
                      </button>
                    </>
                  )}
                  <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                    <p className="text-xs font-semibold tracking-widest text-white/70">{project.client || project.category}</p>
                    <p className="mt-1 text-sm font-semibold text-white sm:text-base">{project.title}</p>
                  </div>
                </>
              );

              return modoEdicao ? (
                <div key={project.slug} className="group relative block h-80 w-full overflow-hidden rounded-sm bg-stone-100">
                  {card}
                </div>
              ) : (
                <Link key={project.slug} href={`/portfolio/${project.slug}`} className="group relative block h-80 w-full overflow-hidden rounded-sm">
                  {card}
                </Link>
              );
            })}
          </div>
          )}
          {!modoEdicao && estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && temMais && (
            <div ref={sentinelRef} className="mt-10">
              {aCarregarMais && <SkeletonListaPortfolio qtd={3} />}
            </div>
          )}
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <EditableText id="pages.portfolio.manifestoLabel" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.pages.portfolio.manifestoLabel}</EditableText>
          <EditableText id="pages.portfolio.manifestoTitle" as="h2" className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl">{t.pages.portfolio.manifestoTitle}</EditableText>
          <EditableText id="pages.portfolio.manifestoSubtitle" as="p" className="mt-4 text-base leading-relaxed text-black/60 sm:text-lg">{t.pages.portfolio.manifestoSubtitle}</EditableText>
          <Link href="/manifesto" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <EditableText id="pages.portfolio.manifestoCta" as="span" tipo="botao">{t.pages.portfolio.manifestoCta}</EditableText>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

export default function PortfolioPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="portfolio" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PortfolioInner />
    </ContentProvider>
  );
}
