'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

export default function AboutValues() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const values = t.pages.about.values.map((value, index) => ({
    number: String(index + 1).padStart(2, '0'),
    ...value,
  }));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-values-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
      });

      gsap.from('[data-values-item]', {
        opacity: 0,
        y: 16,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-values-list]', start: 'top 80%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-2xl">
        <div data-values-reveal>
          <EditableText id="pages.about.valuesLabel" as="p" className="text-xs font-semibold tracking-widest text-black/40">
            {t.pages.about.valuesLabel}
          </EditableText>
        </div>
        <div data-values-reveal>
          <EditableText id="pages.about.valuesIntro" as="p" className="mt-6 text-lg leading-relaxed text-black/70 sm:text-xl" tamanhos={{ P: 'text-base sm:text-lg', M: 'text-lg sm:text-xl', G: 'text-xl sm:text-2xl' }} classNameTamanho="text-lg sm:text-xl">
            {t.pages.about.valuesIntro}
          </EditableText>
        </div>

        <div data-values-list className="mt-14 divide-y divide-black/10 border-y border-black/10">
          {values.map((value, index) => {
            const isActive = modoEdicao || index === activeIndex;
            return (
              <button
                key={value.number}
                type="button"
                data-values-item
                onMouseEnter={() => { if (!modoEdicao) setActiveIndex(index); }}
                onClick={() => { if (!modoEdicao) setActiveIndex(index); }}
                className="block w-full cursor-pointer py-6 text-left"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-xs text-black/40">{value.number}</span>
                  <EditableText
                    id={`pages.about.values.${index}.title`}
                    as="h3"
                    className={`text-2xl font-semibold transition-colors duration-300 sm:text-3xl ${
                      isActive ? 'text-black' : 'text-black/35'
                    }`}
                    tamanhos={{ P: 'text-xl sm:text-2xl', M: 'text-2xl sm:text-3xl', G: 'text-3xl sm:text-4xl' }}
                    classNameTamanho="text-2xl sm:text-3xl"
                  >
                    {value.title}
                  </EditableText>
                </div>

                <div
                  className={`grid transition-all duration-500 ease-out ${
                    isActive
                      ? 'mt-3 grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden pl-8">
                    <EditableText
                      id={`pages.about.values.${index}.description`}
                      as="p"
                      className="text-sm text-black/60 sm:text-base"
                      tamanhos={{ P: 'text-xs sm:text-sm', M: 'text-sm sm:text-base', G: 'text-base sm:text-lg' }}
                      classNameTamanho="text-sm sm:text-base"
                    >
                      {value.description}
                    </EditableText>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div data-values-reveal className="mt-10 text-center sm:text-left">
          <Link
            href="/servicos"
            onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
            className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-2.5 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <EditableText id="pages.about.valuesCta" as="span" tipo="botao">{t.pages.about.valuesCta}</EditableText>
          </Link>
        </div>
      </div>
    </section>
  );
}
