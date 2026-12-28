'use client';

import { useEffect, useRef } from 'react';
import MediaReveal from '../MediaReveal';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import SplashCursor from '../SplashCursor/SplashCursor';
import EditableText from '../editor/EditableText';
import { useEditor } from '../editor/ContentProvider';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const CONTACTOS_HERO_VIDEO = '/videos/contacto.mp4';
const CONTACTOS_HERO_POSTER = 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?w=1600&q=80';

export default function ContactosHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const imagemHero = editor?.obterImagem('pages.contacts.heroImage');
  const posterOverride = imagemHero && 'url' in imagemHero ? imagemHero.url : undefined;
  const posterFinal = posterOverride === null ? null : (posterOverride || CONTACTOS_HERO_POSTER);
  const imagemFoiAlterada = posterOverride !== undefined;
  const videoCampo = editor?.obterImagem('pages.contacts.heroVideo');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = imagemHero?.semVideo === true || (imagemFoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = modoEmbutido ? undefined : (semVideo ? undefined : (videoUrlOverride || CONTACTOS_HERO_VIDEO));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-contactos-hero]', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden">
      <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
        <div className="absolute inset-0">
          {posterFinal === null ? (
            <div className="absolute inset-0 bg-stone-200">
              <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                const el = sectionRef.current?.querySelector('[data-editor-image="pages.contacts.heroImage"]') as HTMLElement | null;
                if (el && editor) editor.seleccionar('pages.contacts.heroImage', 'imagem', el, posterFinal ?? null);
              }} />
            </div>
          ) : (
            <MediaReveal poster={posterFinal} alt="Contactos" priority videoSrc={videoAtivo} className="absolute inset-0" />
          )}
          {modoEdicao && (
            <>
              <button type="button" data-editor-allow="true" data-editor-image="pages.contacts.heroImage" aria-label="Editar imagem de fundo do topo" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.contacts.heroImage', 'imagem', e.currentTarget as HTMLElement, posterFinal ?? null); }} className="absolute inset-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70" title="Editar imagem de fundo" />
              <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.contacts.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || CONTACTOS_HERO_VIDEO)); }} className="absolute right-4 top-28 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white sm:top-32 lg:right-6 lg:top-36">Editar vídeo de fundo</button>
            </>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
        <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-10 lg:px-10 lg:pb-16">
          <div className="mx-auto max-w-4xl">
            <EditableText id="pages.contacts.heroTitle" as="h1" data-contactos-hero className="text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl" tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }} classNameTamanho="text-3xl sm:text-4xl lg:text-5xl">
              {t.pages.contacts.heroTitle}
            </EditableText>
            <EditableText id="pages.contacts.heroSubtitle" as="p" data-contactos-hero className="mt-2 text-base text-white/80 sm:text-lg" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">
              {t.pages.contacts.heroSubtitle}
            </EditableText>
          </div>
        </div>
      </div>
    </section>
  );
}
