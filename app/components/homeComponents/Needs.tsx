'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SERVICES, localizeService, type ServiceItem } from '../../data/servicos';
import { fetchServicos } from '../../lib/cms';
import CardArrow from '../CardArrow';
import { useI18n } from '../../lib/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export default function Needs() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const [baseServices, setBaseServices] = useState<ServiceItem[]>(SERVICES);
  useEffect(() => { fetchServicos().then(setBaseServices).catch(() => undefined); }, []);

  const needs = baseServices.map((s) => {
    const service = localizeService(s, locale);
    return {
      slug: service.slug,
      category: service.needCategory,
      title: service.needTitle,
      image: service.image,
    };
  });

  useEffect(() => {
    if (!sectionRef.current) return;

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
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p data-needs-reveal className="text-xs font-semibold tracking-widest text-black/40">
          {t.home.needs.label}
        </p>
        <h2 data-needs-reveal className="mt-2 text-3xl font-extrabold text-black sm:text-4xl">
          {t.home.needs.title}
        </h2>
        <p data-needs-reveal className="mt-4 text-base text-black/60 sm:text-lg">
          {t.home.needs.subtitle}
        </p>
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
              <Image
                src={need.image}
                alt={need.title}
                fill
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/25" />

              <CardArrow />
            </Link>

            <div data-needs-caption className="px-1 py-4">
              <p className="text-base font-semibold text-black sm:text-lg">
                {need.title}
              </p>
              <p className="mt-1 text-sm text-black/45">{need.category}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
