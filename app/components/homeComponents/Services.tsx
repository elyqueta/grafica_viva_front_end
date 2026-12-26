'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PROJECTS, localizeProject, type PortfolioCard } from '../../data/portfolio';
import { fetchProjetos } from '../../lib/cms';
import { ORCAMENTO_LINK } from '../../lib/constants';
import AccordionGallery from '../AccordionGallery/AccordionGallery';
import { useI18n } from '../../lib/LanguageContext';


export default function Services() {
  const { t, locale } = useI18n();
  const [baseProjects, setBaseProjects] = useState<PortfolioCard[]>(PROJECTS);
  useEffect(() => { fetchProjetos().then(setBaseProjects).catch(() => undefined); }, []);
  const items = baseProjects.slice(0, 5).map((p) => {
    const project = localizeProject(p, locale);
    return {
      image: project.image,
      label: project.title,
      alt: project.title,
      link: `/portfolio/${project.slug}`,
    };
  });

  return (
    <section id="servicos" className="relative w-full bg-amber-50">
      <div className="mx-auto max-w-7xl px-6 pt-24 lg:px-10">
        <p className="text-xs font-semibold tracking-widest text-black/40">
          {t.home.projects.label}
        </p>
        <h2 className="mt-2 text-3xl font-extrabold text-black sm:text-4xl">
          {t.home.projects.title}
        </h2>
        <p className="mt-4 max-w-xl text-base text-black/60 sm:text-lg">
          {t.home.projects.subtitle}
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-7xl px-6 lg:px-10">
        <AccordionGallery
          items={items}
          defaultIndex={2}
          expandRatio={0.52}
          trigger="hover"
          overlayColor="#0b0b0c"
          accentColor="#e11d48"
          height={480}
          radius={4}
          gap={10}
          grayscale={true}
        />
      </div>

      <div className="mx-auto mt-12 max-w-7xl px-6 pb-4 text-center lg:px-10">
        <Link
          href={ORCAMENTO_LINK}
          className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          {t.home.projects.cta}
        </Link>
      </div>
    </section>
  );
}
