'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrollFillHeading from './ScrollFillHeading';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../../lib/constants';

gsap.registerPlugin(ScrollTrigger);

export default function ServicosCtaFinal() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-cta-final-reveal]', {
        opacity: 0,
        y: 16,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 85%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-3xl text-center">
        {modoEmbutido ? (
          <EditableText
            id="pages.services.finalCtaTitle"
            as="h2"
            className="mx-auto text-center text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl"
            tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }}
            classNameTamanho="text-3xl sm:text-4xl lg:text-5xl"
          >
            {t.pages.services.finalCtaTitle}
          </EditableText>
        ) : (
          <ScrollFillHeading
            text={t.pages.services.finalCtaTitle}
            className="mx-auto text-center text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl"
          />
        )}

        <div data-cta-final-reveal>
          <EditableText
            id="pages.services.finalCtaSubtitle"
            as="p"
            className="mt-6 text-base text-black/60 sm:text-lg"
            tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }}
            classNameTamanho="text-base sm:text-lg"
          >
            {t.pages.services.finalCtaSubtitle}
          </EditableText>
        </div>

        <div className={`mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row ${modoEdicao ? 'pointer-events-auto' : ''}`}>
          <Link
            data-cta-final-reveal
            href={ORCAMENTO_LINK}
            onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
            className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <EditableText id="pages.services.ctaQuote" as="span" tipo="botao">{t.pages.services.ctaQuote}</EditableText>
          </Link>

          <a
            data-cta-final-reveal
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
