"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../../lib/LanguageContext";

gsap.registerPlugin(ScrollTrigger);

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();

  const steps = t.home.how.steps.map((step, index) => ({
    number: String(index + 1).padStart(2, '0'),
    title: step.title,
    description: step.description,
  }));

  useEffect(() => {
    if (!sectionRef.current) return;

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
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p
          data-how-reveal
          className="text-xs font-semibold tracking-widest text-black/40"
        >
          {t.home.how.label}
        </p>
        <h2
          data-how-reveal
          className="mt-2 text-3xl font-extrabold text-black sm:text-4xl"
        >
          {t.home.how.title}
        </h2>
        <p data-how-reveal className="mt-4 text-base text-black/60 sm:text-lg">
          {t.home.how.subtitle}
        </p>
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

              <h3 className="mt-5 text-lg font-semibold text-black sm:text-xl">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-black/60 sm:text-base">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
