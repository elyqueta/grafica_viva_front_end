'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SERVICES, localizeService, type ServiceItem } from '../../data/servicos';
import { fetchServicos } from '../../lib/cms';
import CardArrow from '../CardArrow';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

export default function Needs() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  const [baseServices, setBaseServices] = useState<ServiceItem[]>(SERVICES);
  useEffect(() => { fetchServicos().then(setBaseServices).catch(() => undefined); }, []);

  const needs = baseServices.map((s) => {
    const service = localizeService(s, locale);
    const override = editor?.obterImagemRegisto('servicos', service.slug, 'imagem');
    const imagem = override === null ? null : (override || service.image);
    return {
      slug: service.slug,
      category: service.needCategory,
      title: service.needTitle,
      image: imagem,
      originalImage: service.image,
    };
  });

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-needs-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });

      gsap.from('[data-needs-card]', {
        opacity: 0,
        scale: 1.04,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-needs-list]', start: 'top 85%' },
      });

      gsap.from('[data-needs-caption]', {
        opacity: 0,
        y: 10,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-needs-list]', start: 'top 75%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
        <EditableText id="home.needs.label" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.home.needs.label}</EditableText>
        <EditableText id="home.needs.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.needs.title}</EditableText>
        <EditableText id="home.needs.subtitle" as="p" className="mt-4 text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.needs.subtitle}</EditableText>
      </div>

      <div
        data-needs-list
        className="mt-14 grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      >
        {needs.map((need) => (
          <div key={need.slug} data-needs-card>
            <Link
              href="/servicos"
              className="group relative block h-74 w-full overflow-hidden sm:h-72 lg:h-90"
            >
              {need.image ? (
                <ImagemComFallback
                  src={need.image}
                  alt={need.title}
                  fill
                  sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <PlaceholderImagem modoEdicao={modoEdicao} />
              )}

              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/25" />

              {modoEdicao && (
                <button
                  type="button"
                  data-editor-allow="true"
                  aria-label={`Editar imagem de ${need.title}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('servicos', need.slug, 'imagem', `Serviço › ${need.title}`, e.currentTarget as HTMLElement, need.originalImage); }}
                  className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                  title="Editar imagem"
                />
              )}

              <CardArrow />
            </Link>

            <div data-needs-caption className="px-1 py-4 relative">
              <p className="text-base font-semibold text-black sm:text-lg">
                {editor?.obterCampoRegisto('servicos', need.slug, 'needTitle') ?? need.title}
              </p>
              <p className="mt-1 text-sm text-black/45">{editor?.obterCampoRegisto('servicos', need.slug, 'needCategory') ?? need.category}</p>
              {modoEdicao && (
                <button
                  type="button"
                  data-editor-allow="true"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); const base = baseServices.find((x) => x.slug === need.slug); editor?.seleccionarTextoRegisto('servicos', need.slug, `Serviço › ${need.title}`, e.currentTarget as HTMLElement, { needTitle: editor?.obterCampoRegisto('servicos', need.slug, 'needTitle') ?? (base?.needTitle ?? ''), needTitleEn: editor?.obterCampoRegisto('servicos', need.slug, 'needTitleEn') ?? (base?.needTitleEn ?? ''), needCategory: editor?.obterCampoRegisto('servicos', need.slug, 'needCategory') ?? (base?.needCategory ?? ''), needCategoryEn: editor?.obterCampoRegisto('servicos', need.slug, 'needCategoryEn') ?? (base?.needCategoryEn ?? '') }); }}
                  className="absolute inset-0 cursor-pointer rounded-sm ring-1 ring-transparent hover:ring-2 hover:ring-dashed hover:ring-rose-600/50"
                  aria-label={`Editar textos de ${need.title}`}
                  title="Editar texto"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
