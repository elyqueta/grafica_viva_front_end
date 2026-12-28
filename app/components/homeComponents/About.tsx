'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  const [imagemModal, setImagemModal] = useState<string | null>(null);

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      });

      tl.from('[data-about-label]', {
        opacity: 0,
        y: 16,
        duration: 0.6,
        ease: 'power2.out',
      })
        .from(
          '[data-about-image]',
          {
            opacity: 0,
            y: 40,
            rotate: 0,
            scale: 0.94,
            duration: 0.9,
            ease: 'power3.out',
          },
          '-=0.3',
        )
        .from(
          '[data-about-text]',
          {
            opacity: 0,
            y: 24,
            duration: 0.7,
            ease: 'power2.out',
          },
          '-=0.6',
        )
        .from(
          '[data-about-quote]',
          {
            opacity: 0,
            y: 16,
            duration: 0.6,
            ease: 'power2.out',
          },
          '-=0.3',
        )
        .from(
          '[data-about-cta]',
          {
            opacity: 0,
            y: 12,
            duration: 0.5,
            ease: 'power2.out',
          },
          '-=0.3',
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      id="sobre"
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 lg:items-center lg:justify-between lg:gap-8">
        <div data-about-label className="w-full text-center lg:w-1/4 lg:text-left">
          <EditableText id="home.about.label" as="p" className="text-xs font-semibold tracking-widest text-black/60">{t.home.about.label}</EditableText>
          <EditableText id="home.about.brand" as="p" className="mt-1 text-sm font-semibold text-black/70">{t.home.about.brand}</EditableText>
        </div>

        <div className='flex flex-col gap-10 lg:items-center lg:flex-row lg:justify-between lg:gap-10'>

        <div
          data-about-image
          className="w-full shrink-0 sm:w-64 lg:w-110"
          >
          {(() => {
            const img = editor?.obterImagem('home.about.image');
            const url = img && 'url' in img ? (img.url as string | null | undefined) : undefined;
            const src = url === null ? null : (url || 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&q=80');
            const altura = img?.altura;
            const largura = img?.largura;
            const maxW = largura === 'P' ? '16rem' : largura === 'G' ? '36rem' : largura === 'M' ? '26rem' : undefined;
            const h = altura === 'P' ? '18rem' : altura === 'G' ? '34rem' : altura === 'M' ? '26rem' : undefined;
            return (
              <div className="relative overflow-hidden transition-all duration-500 ease-out" style={{ ...(maxW ? { maxWidth: maxW, width: '100%' } : {}), ...(h ? { height: h } : {}) }}>
                {src === null ? (
                  <div className="relative w-full" style={{ height: h ?? '24rem' }}><PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => { const el = document.querySelector('[data-editor-image="home.about.image"]') as HTMLElement | null; if (el) editor?.seleccionar('home.about.image','imagem',el, null); }} /></div>
                ) : (
                  <ImagemComFallback src={src} alt={t.home.about.imageAlt} width={600} height={750} className={`w-full object-cover transition-all duration-500 ease-out ${h ? 'h-full' : 'h-auto'}`} style={h ? { height: '100%' } : undefined} />
                )}
                {!modoEdicao && src && (
                  <button type="button" onClick={() => setImagemModal(src)} className="absolute inset-0 cursor-pointer" aria-label="Ampliar imagem" />
                )}
                {modoEdicao && (
                  <button
                    type="button"
                    data-editor-allow="true"
                    data-editor-image="home.about.image"
                    aria-label="Editar imagem"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('home.about.image','imagem', e.currentTarget as HTMLElement, src); }}
                    className="absolute inset-0 cursor-pointer transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-600/70"
                    title="Editar imagem"
                  />
                )}
              </div>
            );
          })()}
        </div>

        <div data-about-text className="w-full lg:w-1/3">
          <EditableText id="home.about.title" as="h2" className="text-2xl font-extrabold leading-tight text-black sm:text-3xl" tamanhos={{P:'text-xl sm:text-2xl',M:'text-2xl sm:text-3xl',G:'text-3xl sm:text-4xl'}} classNameTamanho="text-2xl sm:text-3xl">{t.home.about.title}</EditableText>
          <EditableText id="home.about.description" as="p" className="mt-4 text-base leading-relaxed text-black/70 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.about.description}</EditableText>
        </div>  
      </div>
    </div>

     <div className="mx-auto mt-16 max-w-2xl text-center">
        <Link
          data-about-cta
          href="/sobre"
          className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-2.5 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
          <EditableText id="home.about.cta" as="span" tipo="botao">{t.home.about.cta}</EditableText>
        </Link>
      </div>
      {imagemModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85 p-4" onClick={() => setImagemModal(null)} role="dialog" aria-modal="true">
          <button type="button" onClick={() => setImagemModal(null)} className="absolute right-4 top-4 z-10 cursor-pointer rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20" aria-label="Fechar">Fechar</button>
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <ImagemComFallback src={imagemModal} alt={t.home.about.imageAlt} fill sizes="100vw" className="object-contain" />
          </div>
        </div>
      )}
    </section>
  );
}
