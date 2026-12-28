'use client';

import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/NavBar';
import Footer from '../components/Footer';
import PageShell from '../components/homeComponents/PageShell';
import MediaReveal from '../components/MediaReveal';
import { localizeProject, type PortfolioCard } from '../data/portfolio';
import { fetchProjetosPagina } from '../lib/cms';
import { EstadoConteudo } from '../components/EstadoConteudo';
import { SkeletonListaPortfolio } from '../components/Skeletons';
import Image from 'next/image';
import Link from 'next/link';
import { useI18n } from '../lib/LanguageContext';
import SplashCursor from '../components/SplashCursor/SplashCursor';

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const PORTFOLIO_HERO_VIDEO = '/videos/portfolio.mp4';

export default function PortfolioPage() {
  const { t, locale } = useI18n();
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
  const projects = baseProjects.map((p) => localizeProject(p, locale));
  const projectsVisiveis = projects;
  const temMais = !!cursor;

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <MediaReveal
            poster="https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80"
            alt="Portfólio"
            priority
            videoSrc={PORTFOLIO_HERO_VIDEO}
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">
                {t.pages.portfolio.label}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                {t.pages.portfolio.title}
              </h1>
              <p className="mt-2 text-base text-white/80 sm:text-lg">
                {t.pages.portfolio.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pt-16 pb-16 lg:px-10 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          {estado === 'carregando' && <SkeletonListaPortfolio qtd={6} />}
          {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os projectos" mensagem="Ocorreu um problema ao ligar à base de conteúdos." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
          {estado === 'vazio' && <EstadoConteudo estado="vazio" titulo="Ainda não há projectos publicados" mensagem="Quando houver projectos no portfólio, eles vão aparecer aqui." />}

          {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projectsVisiveis.map((project) => (
              <Link
                key={project.slug}
                href={`/portfolio/${project.slug}`}
                className="group relative block h-80 w-full overflow-hidden rounded-sm"
              >
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                  <p className="text-xs font-semibold tracking-widest text-white/70">
                    {project.client}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white sm:text-base">
                    {project.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          )}
          {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && temMais && (
            <div ref={sentinelRef} className="mt-10">
              {aCarregarMais && <SkeletonListaPortfolio qtd={3} />}
            </div>
          )}
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-widest text-black/40">
            {t.pages.portfolio.manifestoLabel}
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl">
            {t.pages.portfolio.manifestoTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-black/60 sm:text-lg">
            {t.pages.portfolio.manifestoSubtitle}
          </p>
          <Link
            href="/manifesto"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {t.pages.portfolio.manifestoCta}
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
