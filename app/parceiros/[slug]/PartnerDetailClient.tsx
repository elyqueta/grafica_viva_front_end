'use client';

import Link from 'next/link';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import MediaReveal from '../../components/MediaReveal';
import { useI18n } from '../../lib/LanguageContext';
import { localizePartner, type Partner } from '../../data/partners';

const PARCEIRO_VIDEO = '/videos/parceiro-individual.mp4';

export default function PartnerDetailClient({ partner, notFound }: { partner: Partner | null; notFound?: boolean }) {
  const { locale } = useI18n();
  const p = partner ? localizePartner(partner, locale) : null;
  const copy = locale === 'en' ? {
    notFoundTitle: 'Partner not found',
    notFoundDesc: 'The partner you are looking for does not exist or was removed.',
    notFoundCta: 'View all partners',
    about: 'About',
    contacts: '[contacts]',
    info: 'Information and contacts',
    email: 'Email',
    phone: 'Phone',
    website: 'Website',
  } : {
    notFoundTitle: 'Parceiro não encontrado',
    notFoundDesc: 'O parceiro que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os parceiros',
    about: 'Sobre',
    contacts: '[contactos]',
    info: 'Informações e contactos',
    email: 'Email',
    phone: 'Telefone',
    website: 'Website',
  };

  if (notFound || !p) {
    return (
      <PageShell footer={<Footer />}>
        <Navbar />
        <section className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">{copy.notFoundTitle}</h2>
            <p className="mt-4 text-base text-black/60 sm:text-lg">{copy.notFoundDesc}</p>
            <Link href="/parceiros" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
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
          <MediaReveal poster={p.logo} alt={p.name} priority videoSrc={PARCEIRO_VIDEO} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">[{p.category}]</p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{p.name}</h1>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.about}</h2>
          <p className="mt-4 text-base leading-relaxed text-black/70 sm:text-lg">{p.description}</p>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-widest text-black/40">{copy.contacts}</p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.info}</h2>
          <div className="mt-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-black/50">{copy.email}</p>
              <a href={`mailto:${p.contactEmail}`} className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">{p.contactEmail}</a>
            </div>
            <div>
              <p className="text-xs font-semibold text-black/50">{copy.phone}</p>
              <a href={`tel:${p.contactPhone}`} className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">{p.contactPhone}</a>
            </div>
            <div>
              <p className="text-xs font-semibold text-black/50">{copy.website}</p>
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">{p.url}</a>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
