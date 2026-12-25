'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Check } from 'lucide-react';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import MediaReveal from '../../components/MediaReveal';
import RelatedProjects from '../../components/servicosComponents/RelatedProjects';
import ScrollFillHeading from '../../components/servicosComponents/ScrollFillHeading';
import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../../lib/constants';
import { useI18n } from '../../lib/LanguageContext';
import { localizeService, type ServiceItem } from '../../data/servicos';
import type { PortfolioCard } from '../../data/portfolio';

type Props = {
  service: ServiceItem | null;
  relatedProjects: PortfolioCard[];
  relatedServices: ServiceItem[];
  notFound?: boolean;
};

export default function ServicoDetailClient({ service, relatedProjects, relatedServices, notFound }: Props) {
  const { locale } = useI18n();
  const localizedService = service ? localizeService(service, locale) : null;
  const localizedRelatedServices = relatedServices.map((s) => localizeService(s, locale));

  const copy = locale === 'en' ? {
    whatWeDo: 'What we do',
    relatedProjects: '[related projects]',
    realExamples: 'Real examples',
    otherServices: '[other services]',
    relatedServices: 'Related services',
    ctaTitle: 'Already know what you need?',
    ctaSubtitle: 'Talk to us and request a quote for your next project.',
    quote: 'Request a quote',
    whatsapp: 'Chat on WhatsApp',
    notFoundTitle: 'Service not found',
    notFoundDesc: 'The service you are looking for does not exist or was removed.',
    notFoundCta: 'View all services',
  } : {
    whatWeDo: 'O que fazemos',
    relatedProjects: '[projectos relacionados]',
    realExamples: 'Exemplos reais',
    otherServices: '[outros serviços]',
    relatedServices: 'Serviços relacionados',
    ctaTitle: 'Já sabe do que precisa?',
    ctaSubtitle: 'Fale connosco e peça um orçamento para o seu próximo projecto.',
    quote: 'Pedir orçamento',
    whatsapp: 'Falar pelo WhatsApp',
    notFoundTitle: 'Serviço não encontrado',
    notFoundDesc: 'O serviço que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os serviços',
  };

  if (notFound || !localizedService) {
    return (
      <PageShell footer={<Footer />}>
        <Navbar />
        <section className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">{copy.notFoundTitle}</h2>
            <p className="mt-4 text-base text-black/60 sm:text-lg">{copy.notFoundDesc}</p>
            <Link href="/servicos" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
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
            poster={localizedService.image}
            alt={localizedService.title}
            priority
            videoSrc="/videos/servicos-slug.mp4"
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">
                [{localizedService.number}]
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                {localizedService.title}
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <p className="text-base leading-relaxed text-black/70 sm:text-lg">
            {localizedService.description}
          </p>

          <div className="mt-12">
            <h2 className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">
              {copy.whatWeDo}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {localizedService.items.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-rose-600">
                    <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                  </span>
                  <span className="text-base text-black/80">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-semibold tracking-widest text-black/40">
              {copy.relatedProjects}
            </p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">
              {copy.realExamples}
            </h2>
            <div className="mt-10">
              <RelatedProjects projects={relatedProjects} />
            </div>
          </div>
        </section>
      )}

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-widest text-black/40">
            {copy.otherServices}
          </p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">
            {copy.relatedServices}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {localizedRelatedServices.slice(0, 3).map((related) => (
              <Link
                key={related.id}
                href={`/servicos/${related.slug}`}
                className="group relative block h-64 w-full overflow-hidden rounded-sm"
              >
                <Image
                  src={related.image}
                  alt={related.title}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                  <p className="text-xs font-semibold tracking-widest text-white/70">
                    [{related.number}]
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white sm:text-base">
                    {related.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <ScrollFillHeading
            text={copy.ctaTitle}
            className="mx-auto text-center text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl"
          />
          <p className="mt-6 text-base text-black/60 sm:text-lg">
            {copy.ctaSubtitle}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href={`${ORCAMENTO_LINK}?servico=${localizedService.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.quote}
            </Link>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              {copy.whatsapp}
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
