'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../../lib/constants';

export default function FinalCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-final-cta-reveal]', {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="relative mx-auto max-w-3xl text-center">
        <EditableText id="home.finalCta.label" as="p" className="text-xs font-semibold tracking-widest text-amber-50/50">{t.home.finalCta.label}</EditableText>
        <EditableText id="home.finalCta.title" as="h2" className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl" tamanhos={{P:'text-2xl sm:text-3xl lg:text-4xl',M:'text-3xl sm:text-4xl lg:text-5xl',G:'text-4xl sm:text-5xl lg:text-6xl'}} classNameTamanho="text-3xl sm:text-4xl lg:text-5xl">{t.home.finalCta.title}</EditableText>
        <EditableText id="home.finalCta.subtitle" as="p" className="mt-4 text-base text-black sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.finalCta.subtitle}</EditableText>

        <div data-final-cta-reveal className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href={ORCAMENTO_LINK}
            className="rounded-full bg-black px-6 py-3 text-sm font-bold tracking-wide text-white transition-colors hover:bg-white/90 hover:text-black"
          >
            <EditableText id="home.finalCta.ctaQuote" as="span" tipo="botao">{t.home.finalCta.ctaQuote}</EditableText>
          </Link>

          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-black px-6 py-3 text-sm font-bold tracking-wide text-black transition-colors hover:bg-black hover:text-white"
          >
            <EditableText id="home.finalCta.ctaWhatsapp" as="span" tipo="botao">{t.home.finalCta.ctaWhatsapp}</EditableText>
          </a>
        </div>
      </div>
    </section>
  );
}