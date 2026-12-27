'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PARTNERS, type Partner } from '../../data/partners';
import { fetchParceiros } from '../../lib/cms';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

type PartnersProps = {
  sectionId?: string;
};

export default function Partners({ sectionId }: PartnersProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const loopTweenRef = useRef<gsap.core.Tween | null>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  const [basePartners, setBasePartners] = useState<Partner[]>(PARTNERS);

  useEffect(() => { fetchParceiros().then(setBasePartners).catch(() => undefined); }, []);

  useEffect(() => {
    if (!sectionRef.current || basePartners.length === 0 || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-partners-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });

      if (trackRef.current) {
        // A faixa renderiza a lista duplicada (ver `loopItems`), por isso
        // basta animar metade da largura total para o loop ficar contínuo,
        // sem "salto" visível quando reinicia.
        const halfWidth = trackRef.current.scrollWidth / 2;

        loopTweenRef.current = gsap.to(trackRef.current, {
          x: -halfWidth,
          duration: halfWidth / 40, // velocidade constante, independente do nº de logos
          ease: 'none',
          repeat: -1,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [basePartners, modoEmbutido]);

  if (basePartners.length === 0) return null;

  const partners = basePartners.map((p) => {
    const override = editor?.obterImagemRegisto('parceiros', p.slug, 'logo');
    const logo = override === null ? null : (override || p.logo);
    return { ...p, logo };
  });
  const loopItems = [...partners, ...partners];

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <EditableText id="home.partners.label" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.home.partners.label}</EditableText>
        <EditableText id="home.partners.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.partners.title}</EditableText>
        <EditableText id="home.partners.subtitle" as="p" className="mt-4 text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.partners.subtitle}</EditableText>
      </div>

      <div
        className="relative mt-14"
        onMouseEnter={() => loopTweenRef.current?.pause()}
        onMouseLeave={() => loopTweenRef.current?.play()}
      >
        {/* Desvanecimento nas margens, para o loop não cortar bruscamente */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-amber-50 via-amber-50/90 to-transparent backdrop-blur-[2px] sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-amber-50 via-amber-50/90 to-transparent backdrop-blur-[2px] sm:w-40" />

        {modoEdicao ? (
          <div className="flex flex-wrap items-center justify-center gap-8">
            {partners.map((partner) => (
              <div key={partner.slug} className="group relative flex h-20 w-36 shrink-0 items-center justify-center rounded-sm border border-black/10 bg-white/50 p-3">
                {partner.logo ? (
                  <Image
                    src={partner.logo}
                    alt={partner.name}
                    width={160}
                    height={64}
                    className="h-10 w-auto object-contain sm:h-12"
                  />
                ) : (
                  <div className="text-xs text-black/35">Sem logo</div>
                )}
                <button
                  type="button"
                  data-editor-allow="true"
                  aria-label={`Editar logo de ${partner.name}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('parceiros', partner.slug, 'logo', `Parceiro › ${partner.name}`, e.currentTarget as HTMLElement, basePartners.find((bp)=>bp.slug===partner.slug)?.logo ?? partner.logo ?? null); }}
                  className="absolute inset-0 z-20 cursor-pointer rounded-sm transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                  title="Editar logo"
                />
              </div>
            ))}
          </div>
        ) : (
          <div ref={trackRef} className="flex w-max items-center gap-12 sm:gap-16">
            {loopItems.map((partner, i) => {
              const isDuplicate = i >= partners.length;
              return (
                <a
                  key={`${partner.name}-${i}`}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-hidden={isDuplicate}
                  tabIndex={isDuplicate ? -1 : 0}
                  title={partner.name}
                  className="group relative flex shrink-0 flex-col items-center justify-center"
                >
                  {partner.logo ? (
                    <Image
                      src={partner.logo}
                      alt={partner.name}
                      width={160}
                      height={64}
                      className="h-10 w-auto object-contain opacity-50 grayscale transition-all duration-300 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0 sm:h-12"
                    />
                  ) : (
                    <div className="h-10 w-20 rounded bg-black/5 sm:h-12" />
                  )}
                  <span className="pointer-events-none mt-2 max-w-[140px] truncate text-[11px] font-medium text-black/0 transition-all duration-200 group-hover:text-black/55">
                    {partner.name}
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}