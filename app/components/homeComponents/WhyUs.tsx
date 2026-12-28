'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

const REASON_IMAGES = [
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900&q=80',
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900&q=80',
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
  'https://images.unsplash.com/photo-1587440871875-191322ee64b0?w=900&q=80',
  'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=900&q=80',
];

export default function WhyUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;

  const reasons = t.home.why.reasons.map((reason, index) => ({
    ...reason,
    image: REASON_IMAGES[index] ?? REASON_IMAGES[0],
  }));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-why-us-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });

      gsap.from('[data-why-us-card]', {
        opacity: 0,
        scale: 1.04,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-why-us-grid]', start: 'top 85%' },
      });

      gsap.from('[data-why-us-caption]', {
        opacity: 0,
        y: 10,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-why-us-grid]', start: 'top 75%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <EditableText id="home.why.label" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.home.why.label}</EditableText>
        <EditableText id="home.why.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.why.title}</EditableText>
      </div>

      <div
        data-why-us-grid
        className="mt-14 grid max-w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"
      >
        {reasons.map((reason, index) => {
          const imgOverride = editor?.obterImagem(`home.why.${index}.image`);
          const url = imgOverride && 'url' in imgOverride ? (imgOverride.url as string | null | undefined) : undefined;
          const src = url === null ? null : (url || reason.image);
          const altura = imgOverride?.altura;
          const alturaClasse = altura === 'P' ? 'h-48 sm:h-56 lg:h-96' : altura === 'G' ? 'h-80 sm:h-96 lg:h-[42rem]' : 'h-64 w-full sm:h-72 lg:h-150';
          return (
          <div key={index} data-why-us-card>
            <div className={`group relative w-full overflow-hidden transition-all duration-500 ease-out ${alturaClasse}`}>
              {src === null ? (
                <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => { const el = document.querySelector(`[data-editor-image="home.why.${index}.image"]`) as HTMLElement | null; if (el) editor?.seleccionar(`home.why.${index}.image`,'imagem',el, src); }} />
              ) : (
                <ImagemComFallback
                  src={src}
                  alt={reason.title}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/25" />
              {modoEdicao && (
                <button
                  type="button"
                  data-editor-allow="true"
                  data-editor-image={`home.why.${index}.image`}
                  aria-label={`Editar imagem ${index + 1}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar(`home.why.${index}.image`,'imagem', e.currentTarget as HTMLElement, src); }}
                  className="absolute inset-0 z-10 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                  title="Editar imagem"
                />
              )}
            </div>

            <div data-why-us-caption className="px-1 py-4">
              <EditableText id={`home.why.reasons.${index}.title`} as="p" className="text-base font-semibold text-black">{reason.title}</EditableText>
              <EditableText id={`home.why.reasons.${index}.description`} as="p" className="mt-1 text-sm text-black/45">{reason.description}</EditableText>
            </div>
          </div>
        ); })}
      </div>
    </section>
  );
}