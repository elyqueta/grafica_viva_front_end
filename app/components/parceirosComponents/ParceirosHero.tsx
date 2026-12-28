'use client';

import { useEffect, useRef } from 'react';
import MediaReveal from '../MediaReveal';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';
import SplashCursor from '../SplashCursor/SplashCursor';

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const PARCEIROS_HERO_VIDEO = '/videos/parceiros.mp4';
const PARCEIROS_HERO_POSTER = 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80';

export default function ParceirosHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const altTexto = (editor?.obterTexto('pages.partners.heroImageAlt')?.[locale] || '').trim() || t.pages.partners.heroImageAlt;

  const imagemHero = editor?.obterImagem('pages.partners.heroImage');
  const posterOverride = imagemHero && 'url' in imagemHero ? imagemHero.url : undefined;
  const posterFinal = posterOverride === null ? null : (posterOverride || PARCEIROS_HERO_POSTER);
  const imagemFoiAlterada = posterOverride !== undefined;
  const videoCampo = editor?.obterImagem('pages.partners.heroVideo');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = imagemHero?.semVideo === true || (imagemFoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = modoEmbutido ? undefined : (semVideo ? undefined : (videoUrlOverride || PARCEIROS_HERO_VIDEO));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;
    // Sem GSAP aqui: a página usava animações CSS fade-up-soft.
  }, [modoEmbutido]);

  return (
    <section ref={sectionRef} className="relative w-full bg-amber-50">
      <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
        <div className="absolute inset-0">
          {posterFinal === null ? (
            <div className="absolute inset-0 bg-stone-200">
              <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                const el = sectionRef.current?.querySelector('[data-editor-image="pages.partners.heroImage"]') as HTMLElement | null;
                if (el && editor) editor.seleccionar('pages.partners.heroImage', 'imagem', el, posterFinal ?? null);
              }} />
            </div>
          ) : (
            <MediaReveal
              poster={posterFinal}
              alt={altTexto}
              priority
              videoSrc={videoAtivo}
              className="absolute inset-0"
            />
          )}
          {modoEdicao && (
            <>
              <button
                type="button"
                data-editor-allow="true"
                data-editor-image="pages.partners.heroImage"
                aria-label="Editar imagem de fundo do topo"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  editor?.seleccionar('pages.partners.heroImage', 'imagem', e.currentTarget as HTMLElement, posterFinal ?? null);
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
                  editor?.seleccionar('pages.partners.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || PARCEIROS_HERO_VIDEO));
                }}
                className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white sm:top-32 lg:right-6 lg:top-36"
              >
                Editar vídeo de fundo
              </button>
            </>
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
        <div className={`absolute inset-x-0 bottom-0 z-10 px-6 pb-10 lg:px-10 lg:pb-16 ${modoEdicao ? 'pointer-events-none' : ''}`}>
          <div className="mx-auto max-w-4xl">
            <EditableText
              id="pages.partners.heroLabel"
              as="p"
              className={`text-xs font-semibold tracking-widest text-white/70 ${modoEmbutido ? '' : 'fade-up-soft'}`}
              style={modoEmbutido ? undefined : { animationDelay: '40ms' }}
            >
              {t.pages.partners.heroLabel}
            </EditableText>
            <EditableText
              id="pages.partners.heroTitle"
              as="h1"
              className={`mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl ${modoEmbutido ? '' : 'fade-up-soft'}`}
              style={modoEmbutido ? undefined : { animationDelay: '120ms' }}
              tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }}
              classNameTamanho="text-3xl sm:text-4xl lg:text-5xl"
            >
              {t.pages.partners.heroTitle}
            </EditableText>
            <EditableText
              id="pages.partners.heroSubtitle"
              as="p"
              className={`mt-2 text-base text-white/80 sm:text-lg ${modoEmbutido ? '' : 'fade-up-soft'}`}
              style={modoEmbutido ? undefined : { animationDelay: '200ms' }}
              tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }}
              classNameTamanho="text-base sm:text-lg"
            >
              {t.pages.partners.heroSubtitle}
            </EditableText>
          </div>
        </div>
      </div>
    </section>
  );
}
