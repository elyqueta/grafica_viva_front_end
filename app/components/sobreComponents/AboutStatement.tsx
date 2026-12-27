'use client';

import { useEffect, useRef } from 'react';
import MediaReveal from '../MediaReveal';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const SOBRE_VIDEO = '/videos/sobre.mp4';

type ScatterImage = {
  id: string;
  src: string;
  altKey: 'statementImage1Alt' | 'statementImage2Alt' | 'statementImage3Alt';
  size: string;
  position: string;
};

const IMAGES: ScatterImage[] = [
  {
    id: 'pages.about.statementImage1',
    src: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=700&q=80',
    altKey: 'statementImage1Alt',
    size: 'w-56 sm:w-64 lg:w-72',
    position: 'lg:left-[4%] lg:top-[4%]',
  },
  {
    id: 'pages.about.statementImage2',
    src: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?w=700&q=80',
    altKey: 'statementImage2Alt',
    size: 'w-48 sm:w-56 lg:w-60',
    position: 'lg:left-1/2 lg:top-[36%] lg:-translate-x-1/2',
  },
  {
    id: 'pages.about.statementImage3',
    src: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=700&q=80',
    altKey: 'statementImage3Alt',
    size: 'w-56 sm:w-64 lg:w-72',
    position: 'lg:right-[6%] lg:top-[44%]',
  },
];

export default function AboutStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const img1Override = editor?.obterImagem('pages.about.statementImage1');
  const img1Url = img1Override && 'url' in img1Override ? img1Override.url : undefined;
  const img1Final = img1Url === null ? null : (img1Url || IMAGES[0].src);
  const img1FoiAlterada = img1Url !== undefined;
  const videoCampo = editor?.obterImagem('pages.about.statementVideo1');
  const videoUrlOverride = videoCampo && 'url' in videoCampo ? (videoCampo.url as string | null | undefined) : undefined;
  const semVideo = img1Override?.semVideo === true || (img1FoiAlterada && videoUrlOverride === undefined) || videoUrlOverride === null;
  const videoAtivo = modoEmbutido ? undefined : (semVideo ? undefined : (videoUrlOverride || SOBRE_VIDEO));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-scatter-image]', {
        opacity: 0,
        y: 40,
        rotate: 0,
        scale: 0.94,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      });

      gsap.from('[data-scatter-text]', {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  function altResolvido(key: 'statementImage1Alt' | 'statementImage2Alt' | 'statementImage3Alt') {
    const id = `pages.about.${key}`;
    return (editor?.obterTexto(id)?.[locale] || '').trim() || t.pages.about[key];
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 pb-24 pt-36 lg:px-10 lg:pt-44"
    >
      <div className="relative mx-auto flex max-w-3xl flex-col gap-10 lg:h-[90vh] lg:max-w-7xl lg:block">
        {IMAGES.map((img, index) => {
          const alt = altResolvido(img.altKey);
          const override = editor?.obterImagem(img.id);
          const urlOverride = override && 'url' in override ? override.url : undefined;
          const srcFinal = index === 0 ? img1Final : (urlOverride === null ? null : (urlOverride || img.src));
          const altura = override?.altura;
          const largura = override?.largura;
          const maxW = largura === 'P' ? '12rem' : largura === 'G' ? '24rem' : largura === 'M' ? '18rem' : undefined;
          const h = altura === 'P' ? '14rem' : altura === 'G' ? '30rem' : altura === 'M' ? '22rem' : undefined;

          return (
            <div
              key={img.id}
              data-scatter-image
              className={`relative mx-auto overflow-hidden border-white bg-white lg:absolute lg:mx-0 ${img.size} ${img.position} ${index === 0 ? 'aspect-[3/4] sm:aspect-[3/4] lg:aspect-[3/4]' : ''}`}
              style={{ maxWidth: maxW, width: maxW ? '100%' : undefined, height: h }}
            >
              {index === 0 ? (
                srcFinal === null ? (
                  <div className="relative aspect-[3/4] w-full">
                    <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                      const el = sectionRef.current?.querySelector(`[data-editor-image="${img.id}"]`) as HTMLElement | null;
                      if (el && editor) editor.seleccionar(img.id, 'imagem', el, srcFinal ?? null);
                    }} />
                  </div>
                ) : (
                  <MediaReveal poster={srcFinal} alt={alt} videoSrc={videoAtivo} />
                )
              ) : (
                srcFinal === null ? (
                  <div className="relative aspect-[5/6] w-full">
                    <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                      const el = sectionRef.current?.querySelector(`[data-editor-image="${img.id}"]`) as HTMLElement | null;
                      if (el && editor) editor.seleccionar(img.id, 'imagem', el, srcFinal ?? null);
                    }} />
                  </div>
                ) : (
                  <ImagemComFallback src={srcFinal} alt={alt} width={700} height={840} className="h-auto w-full object-cover" />
                )
              )}

              {modoEdicao && (
                <>
                  <button
                    type="button"
                    data-editor-allow="true"
                    data-editor-image={img.id}
                    aria-label={`Editar imagem ${index + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      editor?.seleccionar(img.id, 'imagem', e.currentTarget as HTMLElement, srcFinal ?? null);
                    }}
                    className="absolute inset-0 z-20 cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-600/70"
                    title="Editar imagem"
                  />
                  <button
                    type="button"
                    data-editor-allow="true"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      editor?.seleccionar(`pages.about.${img.altKey}`, 'texto', e.currentTarget as HTMLElement, undefined, alt);
                    }}
                    className="absolute bottom-2 left-2 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-black shadow-sm hover:bg-white"
                  >
                    Texto da imagem
                  </button>
                  {index === 0 && (
                    <button
                      type="button"
                      data-editor-allow="true"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        editor?.seleccionar('pages.about.statementVideo1', 'imagem', e.currentTarget as HTMLElement, videoUrlOverride === null ? null : (videoUrlOverride || SOBRE_VIDEO));
                      }}
                      className="absolute right-2 top-2 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-black shadow-sm hover:bg-white"
                    >
                      Editar vídeo
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}

        <div className={`relative z-10 max-w-md lg:absolute lg:bottom-8 lg:left-0 lg:max-w-sm ${modoEdicao ? 'pointer-events-auto' : ''}`}>
          <h2
            data-scatter-text
            className="text-3xl font-extrabold leading-tight text-black sm:text-3xl lg:text-4xl"
          >
            <EditableText id="pages.about.statementTitle" as="span" tamanhos={{ P: 'text-2xl sm:text-2xl lg:text-3xl', M: 'text-3xl sm:text-3xl lg:text-4xl', G: 'text-4xl sm:text-4xl lg:text-5xl' }} classNameTamanho="text-3xl sm:text-3xl lg:text-4xl">{t.pages.about.statementTitle}</EditableText>
            <br />
            <EditableText id="pages.about.statementTitle2" as="span" tamanhos={{ P: 'text-2xl sm:text-2xl lg:text-3xl', M: 'text-3xl sm:text-3xl lg:text-4xl', G: 'text-4xl sm:text-4xl lg:text-5xl' }} classNameTamanho="text-3xl sm:text-3xl lg:text-4xl">{t.pages.about.statementTitle2}</EditableText>
          </h2>
          <p data-scatter-text className="mt-4 text-base text-black/60 sm:text-lg">
            <EditableText id="pages.about.statementSubtitle1" as="span" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">{t.pages.about.statementSubtitle1}</EditableText>
            <br />
            <EditableText id="pages.about.statementSubtitle2" as="span" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">{t.pages.about.statementSubtitle2}</EditableText>
          </p>
        </div>
      </div>
    </section>
  );
}
