'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

export default function ServicosProcesso() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const steps = t.pages.services.processSteps.map((step, index) => ({
    number: String(index + 1).padStart(2, '0'),
    ...step,
  }));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-processo-heading]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });

      gsap.from('[data-processo-step]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-processo-list]', start: 'top 85%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div data-processo-heading>
          <EditableText
            id="pages.services.processTitle"
            as="h2"
            className="text-2xl font-extrabold leading-tight text-black sm:text-3xl"
            tamanhos={{ P: 'text-xl sm:text-2xl', M: 'text-2xl sm:text-3xl', G: 'text-3xl sm:text-4xl' }}
            classNameTamanho="text-2xl sm:text-3xl"
          >
            {t.pages.services.processTitle}
          </EditableText>
        </div>
      </div>

      <div
        data-processo-list
        className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
      >
        {steps.map((step, index) => (
          <div key={step.number} data-processo-step className="text-left">
            <span className="text-xs font-semibold tracking-widest text-black/60">
              {step.number}
            </span>
            <EditableText
              id={`pages.services.processSteps.${index}.title`}
              as="p"
              className="mt-3 text-lg font-semibold text-black"
              tamanhos={{ P: 'text-base', M: 'text-lg', G: 'text-xl' }}
              classNameTamanho="text-lg"
            >
              {step.title}
            </EditableText>
            <EditableText
              id={`pages.services.processSteps.${index}.description`}
              as="p"
              className="mt-2 text-sm text-black/60"
              tamanhos={{ P: 'text-xs', M: 'text-sm', G: 'text-base' }}
              classNameTamanho="text-sm"
            >
              {step.description}
            </EditableText>
          </div>
        ))}
      </div>
    </section>
  );
}
