'use client';

import { useEffect, useRef, useState } from 'react';
import MediaReveal from '../MediaReveal';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ORCAMENTO_LINK, SERVICOS_LINK } from '../../lib/constants';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';
import dynamic from 'next/dynamic';
const SplashCursor = dynamic(() => import('../SplashCursor/SplashCursor'), { ssr: false });

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const HERO_VIDEO = '/videos/hero.mp4';


gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  const imagemHero = editor?.obterImagem('home.hero.image');
  const posterOverride = imagemHero && 'url' in imagemHero ? imagemHero.url : undefined;
  const posterFinal = posterOverride === null ? null : (posterOverride || '/hero-bg.jpeg');
  const imagemFoiAlterada = posterOverride !== undefined; // trocada ou apagada
  const videoCampo = editor?.obterImagem('home.hero.video');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = imagemHero?.semVideo === true || (imagemFoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = semVideo ? undefined : (videoUrlOverride || HERO_VIDEO);

  const [desktopFx, setDesktopFx] = useState(false);
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setDesktopFx(!(mobile || reduced));
  }, []);

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      // Parallax sutil da imagem de fundo ao scroll — funciona em todos os
      // tamanhos de ecrã, incluindo mobile.
      if (mediaRef.current) {
        gsap.to(mediaRef.current, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      id="inicio"
      data-hero-fade
      ref={sectionRef}
      className={`relative flex min-h-screen w-full items-center overflow-hidden bg-black ${modoEmbutido ? 'opacity-100' : 'opacity-100 lg:opacity-0'}`}
    >
      <div ref={mediaRef} className="absolute inset-0">
        {posterFinal === null ? (
          <div className="absolute inset-0 bg-black">
            <PlaceholderImagem escuro modoEdicao={modoEdicao} onAdicionar={() => {
              const el = sectionRef.current?.querySelector('[data-editor-image="home.hero.image"]') as HTMLElement | null;
              if (el && editor) editor.seleccionar('home.hero.image', 'imagem', el, posterFinal ?? null);
            }} />
          </div>
        ) : (
          <MediaReveal
            poster={posterFinal}
            videoSrc={videoAtivo}
            alt=""
            aria-hidden="true"
          />
        )}
        {modoEdicao && (
          <>
            <button
              type="button"
              data-editor-allow="true"
              data-editor-image="home.hero.image"
              aria-label="Editar imagem de fundo do hero"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const el = e.currentTarget as HTMLElement;
                editor?.seleccionar('home.hero.image', 'imagem', el, posterFinal ?? null);
              }}
              className="absolute inset-x-0 top-0 bottom-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70"
              title="Editar imagem de fundo"
            />
            <button
              type="button"
              data-editor-allow="true"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                editor?.seleccionar('home.hero.video', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || HERO_VIDEO));
              }}
              className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-white/25 bg-black/45 px-3 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-black/60 sm:top-32 lg:right-6 lg:top-36"
            >
              Editar vídeo de fundo
            </button>
          </>
        )}
      </div>
      <div className="absolute inset-0 bg-black/30" />

      {desktopFx && !modoEmbutido && !modoEdicao && (
        <SplashCursor
          rainbow
          size={1}
          force={1}
          swirl={3}
          trail={1}
          clickSplash
          contained
          zIndex={20}
        />
      )}

      <div className={`relative z-10 mx-auto w-full max-w-7xl px-6 pt-24 text-left lg:px-10 ${modoEdicao ? 'pointer-events-none' : ''}`}>
        <EditableText
          id="home.hero.title"
          as="h1"
          className="max-w-3xl text-4xl font-extrabold leading-tight text-amber-50 sm:text-5xl lg:text-6xl"
          tamanhos={{ P: 'text-3xl sm:text-4xl lg:text-5xl', M: 'text-4xl sm:text-5xl lg:text-6xl', G: 'text-5xl sm:text-6xl lg:text-7xl' }}
          classNameTamanho="text-4xl sm:text-5xl lg:text-6xl"
        >
          {t.home.hero.title}
        </EditableText>

        <EditableText
          id="home.hero.subtitle"
          as="p"
          className="mt-6 max-w-xl text-base text-amber-50 sm:text-lg"
          tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }}
          classNameTamanho="text-base sm:text-lg"
        >
          {t.home.hero.subtitle}
        </EditableText>

        <div className={`mt-8 flex items-center justify-start gap-4 ${modoEdicao ? 'pointer-events-auto' : ''}`}>
           <a
             href={ORCAMENTO_LINK}
             onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
              className="rounded-full cursor-pointer bg-amber-50 px-6 py-3 text-sm font-bold tracking-wide text-[#292929c5] transition-colors hover:bg-white/90 hover:text-[#29292980]"
            >
              <EditableText id="home.hero.ctaQuote" as="span" className="hidden sm:inline" tipo="botao">{t.home.hero.ctaQuote}</EditableText>
              <EditableText id="home.hero.ctaQuoteMobile" as="span" className="sm:hidden" tipo="botao">{t.home.hero.ctaQuoteMobile}</EditableText>
            </a>
            
            <a          
              href={SERVICOS_LINK}
              onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
              className={`rounded-full border border-amber-50 px-6 py-3 text-sm font-bold tracking-wide text-amber-50 transition-colors hover:bg-amber-50 hover:text-[#29292980] ${modoEdicao ? 'pointer-events-auto' : ''}`}>
             <EditableText id="home.hero.ctaServices" as="span" className="hidden sm:inline" tipo="botao">{t.home.hero.ctaServices}</EditableText>
              <EditableText id="home.hero.ctaServicesMobile" as="span" className="sm:hidden" tipo="botao">{t.home.hero.ctaServicesMobile}</EditableText>
           </a>
        </div>
      </div>
    </section>
  );
}
