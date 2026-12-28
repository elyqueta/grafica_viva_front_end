'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import MediaReveal from '../MediaReveal';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';
import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../../lib/constants';
import SplashCursor from '../SplashCursor/SplashCursor';

gsap.registerPlugin(ScrollTrigger);

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const SERVICOS_HERO_VIDEO = '/videos/servicos-hero.mp4';
const SERVICOS_HERO_POSTER = 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1600&q=80';

export default function ServicosHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const altTexto = (editor?.obterTexto('pages.services.heroImageAlt')?.[locale] || '').trim() || t.pages.services.heroImageAlt;

  const imagemHero = editor?.obterImagem('pages.services.heroImage');
  const posterOverride = imagemHero && 'url' in imagemHero ? imagemHero.url : undefined;
  const posterFinal = posterOverride === null ? null : (posterOverride || SERVICOS_HERO_POSTER);
  const imagemFoiAlterada = posterOverride !== undefined;
  const videoCampo = editor?.obterImagem('pages.services.heroVideo');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = imagemHero?.semVideo === true || (imagemFoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = modoEmbutido ? undefined : (semVideo ? undefined : (videoUrlOverride || SERVICOS_HERO_VIDEO));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
        },
      });

      tl.from('[data-servicos-hero-label]', {
        opacity: 0,
        y: 16,
        duration: 0.6,
        ease: 'power2.out',
      })
        .from(
          '[data-servicos-hero-title]',
          { opacity: 0, y: 24, duration: 0.7, ease: 'power2.out' },
          '-=0.3',
        )
        .from(
          '[data-servicos-hero-text]',
          { opacity: 0, y: 20, duration: 0.6, ease: 'power2.out' },
          '-=0.4',
        )
        .from(
          '[data-servicos-hero-cta]',
          { opacity: 0, y: 14, duration: 0.5, stagger: 0.08, ease: 'power2.out' },
          '-=0.3',
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden px-6 pb-16 pt-36 lg:px-10 lg:pb-20 lg:pt-44"
    >
      <div className="absolute inset-0">
        {posterFinal === null ? (
          <div className="absolute inset-0 bg-stone-200">
            <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
              const el = sectionRef.current?.querySelector('[data-editor-image="pages.services.heroImage"]') as HTMLElement | null;
              if (el && editor) editor.seleccionar('pages.services.heroImage', 'imagem', el, posterFinal ?? null);
            }} />
          </div>
        ) : (
          <MediaReveal
            poster={posterFinal}
            videoSrc={videoAtivo}
            alt={altTexto}
          />
        )}
        {modoEdicao && (
          <>
            <button
              type="button"
              data-editor-allow="true"
              data-editor-image="pages.services.heroImage"
              aria-label="Editar imagem de fundo do topo"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                editor?.seleccionar('pages.services.heroImage', 'imagem', e.currentTarget as HTMLElement, posterFinal ?? null);
              }}
              className="absolute inset-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70"
              title="Editar imagem de fundo"
            />
            <button
              type="button"
              data-editor-allow="true"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                editor?.seleccionar('pages.services.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || SERVICOS_HERO_VIDEO));
              }}
              className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white sm:top-32 lg:right-6 lg:top-36"
            >
              Editar vídeo de fundo
            </button>
          </>
        )}
        <div className="absolute inset-0 bg-amber-50/80" />
        {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
      </div>

      <div className={`relative z-10 mx-auto max-w-4xl text-center ${modoEdicao ? 'pointer-events-none' : ''}`}>
        <div data-servicos-hero-label>
          <EditableText
            id="pages.services.heroLabel"
            as="p"
            className="text-xs font-semibold tracking-widest text-black/40"
          >
            {t.pages.services.heroLabel}
          </EditableText>
        </div>

        <div data-servicos-hero-title>
          <EditableText
            id="pages.services.heroTitle"
            as="h1"
            className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl"
            tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }}
            classNameTamanho="text-3xl sm:text-4xl lg:text-5xl"
          >
            {t.pages.services.heroTitle}
          </EditableText>
        </div>

        <div data-servicos-hero-text>
          <EditableText
            id="pages.services.heroSubtitle"
            as="p"
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-black/70 sm:text-lg"
            tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }}
            classNameTamanho="text-base sm:text-lg"
          >
            {t.pages.services.heroSubtitle}
          </EditableText>
        </div>

        <div className={`mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row ${modoEdicao ? 'pointer-events-auto' : ''}`}>
          <Link
            data-servicos-hero-cta
            href={ORCAMENTO_LINK}
            onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
            className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <EditableText id="pages.services.ctaQuote" as="span" tipo="botao">{t.pages.services.ctaQuote}</EditableText>
          </Link>

          <a
            data-servicos-hero-cta
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
            className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <EditableText id="pages.services.ctaWhatsapp" as="span" tipo="botao">{t.pages.services.ctaWhatsapp}</EditableText>
          </a>
        </div>
      </div>
    </section>
  );
}
