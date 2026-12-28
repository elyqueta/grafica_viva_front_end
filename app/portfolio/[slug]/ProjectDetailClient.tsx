'use client';

import Link from 'next/link';
import Image from 'next/image';
import ImagemComFallback from '../../components/ImagemComFallback';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import RelatedProjects from '../../components/servicosComponents/RelatedProjects';
import MediaReveal from '../../components/MediaReveal';
import GaleriaImagens from '../../components/GaleriaImagens';
import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../../lib/constants';
import { useI18n } from '../../lib/LanguageContext';
import { localizeService, type ServiceItem } from '../../data/servicos';
import { localizeProject, type PortfolioCard } from '../../data/portfolio';
import SplashCursor from '../../components/SplashCursor/SplashCursor';

type Props = {
  project: PortfolioCard | null;
  service?: ServiceItem;
  relatedProjects: PortfolioCard[];
  notFound?: boolean;
};

export default function ProjectDetailClient({ project, service, relatedProjects, notFound }: Props) {
  const { locale } = useI18n();
  const localizedService = service ? localizeService(service, locale) : undefined;
  const p = project ? localizeProject(project, locale) : null;
  const related = relatedProjects.map((item) => localizeProject(item, locale));
  const copy = locale === 'en' ? {
    notFoundTitle: 'Project not found',
    notFoundDesc: 'The project you are looking for does not exist or was removed.',
    notFoundCta: 'View all projects',
    projectLabel: '[project]',
    objective: 'Objective',
    solution: 'Applied solution',
    gallery: '[gallery]',
    galleryTitle: 'Project images',
    related: '[related projects]',
    relatedTitle: 'Similar work',
    ctaTitle: 'Already know what you need?',
    ctaSubtitle: 'Talk to us and request a quote for your next project.',
    quote: 'Request a quote',
    whatsapp: 'Chat on WhatsApp',
  } : {
    notFoundTitle: 'Projecto não encontrado',
    notFoundDesc: 'O projecto que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os projectos',
    projectLabel: '[projecto]',
    objective: 'Objectivo',
    solution: 'Solução aplicada',
    gallery: '[galeria]',
    galleryTitle: 'Imagens do projecto',
    related: '[projectos relacionados]',
    relatedTitle: 'Trabalhos semelhantes',
    ctaTitle: 'Já sabe do que precisa?',
    ctaSubtitle: 'Fale connosco e peça um orçamento para o seu próximo projecto.',
    quote: 'Pedir orçamento',
    whatsapp: 'Falar pelo WhatsApp',
  };

  if (notFound || !p) {
    return (
      <PageShell footer={<Footer />}>
        <Navbar />
        <section className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">{copy.notFoundTitle}</h2>
            <p className="mt-4 text-base text-black/60 sm:text-lg">{copy.notFoundDesc}</p>
            <Link href="/portfolio" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.notFoundCta}
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <MediaReveal
            poster={p.image}
            alt={p.title}
            priority
            videoSrc={p.category === 'Serviços gráficos' || p.category === 'Graphic services' || p.category === 'Brindes personalizados' || p.category === 'Personalised gifts' ? '/videos/portfolio-individual.mp4' : undefined}
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">{copy.projectLabel}</p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{p.title}</h1>
              <p className="mt-2 text-base font-semibold text-white/90 sm:text-lg">{p.client}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold tracking-widest text-black/40">[{p.category}]</p>
            {localizedService && <span className="text-xs text-black/40">·</span>}
            {localizedService && <p className="text-xs text-black/60">{localizedService.title}</p>}
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.objective}</h2>
            <p className="mt-4 text-base leading-relaxed text-black/70 sm:text-lg">{p.objective}</p>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.solution}</h2>
          <div className="mt-8 space-y-6">
            {p.solution.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-black/70 sm:text-lg">{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-widest text-black/40">{copy.gallery}</p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.galleryTitle}</h2>
          <div className="mt-10">
            <GaleriaImagens imagens={p.gallery.map((src) => ({ src, alt: `${p.title} — galeria` }))} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-semibold tracking-widest text-black/40">{copy.related}</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.relatedTitle}</h2>
            <div className="mt-10">
              <RelatedProjects projects={related} asDetailLinks />
            </div>
          </div>
        </section>
      )}

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{copy.ctaTitle}</h2>
          <p className="mt-6 text-base text-black/60 sm:text-lg">{copy.ctaSubtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={ORCAMENTO_LINK} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.quote}
            </Link>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              {copy.whatsapp}
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
