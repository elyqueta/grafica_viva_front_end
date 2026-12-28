"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../../lib/LanguageContext";
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const steps = t.home.how.steps.map((step, index) => ({
    number: String(index + 1).padStart(2, '0'),
    title: step.title,
    description: step.description,
  }));

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-how-reveal]", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
      });

      gsap.from("[data-how-line]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1,
        ease: "power2.inOut",
        scrollTrigger: { trigger: "[data-how-steps]", start: "top 80%" },
      });

      gsap.from("[data-how-step]", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: "[data-how-steps]", start: "top 80%" },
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
        <EditableText id="home.how.label" as="p" className="text-xs font-semibold tracking-widest text-black/60">{t.home.how.label}</EditableText>
        <EditableText id="home.how.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.how.title}</EditableText>
        <EditableText id="home.how.subtitle" as="p" className="mt-4 text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.how.subtitle}</EditableText>
      </div>

      <div data-how-steps className="relative mx-auto mt-20 max-w-6xl">
        <div
          data-how-line
          className="absolute left-0 right-0 top-4 hidden h-px bg-black/10 lg:block"
        />

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((step) => (
            <div key={step.number} data-how-step className="relative">
              <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black text-xs font-semibold text-amber-50">
                {step.number}
              </span>

              <EditableText id={`home.how.steps.${Number(step.number)-1}.title`} as="h3" className="mt-5 text-lg font-semibold text-black sm:text-xl" tamanhos={{P:'text-base sm:text-lg',M:'text-lg sm:text-xl',G:'text-xl sm:text-2xl'}} classNameTamanho="text-lg sm:text-xl">{step.title}</EditableText>
              <EditableText id={`home.how.steps.${Number(step.number)-1}.description`} as="p" className="mt-2 text-sm text-black/60 sm:text-base" tamanhos={{P:'text-xs sm:text-sm',M:'text-sm sm:text-base',G:'text-base sm:text-lg'}} classNameTamanho="text-sm sm:text-base">{step.description}</EditableText>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
