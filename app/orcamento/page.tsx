'use client';

import { Suspense } from 'react';
import Navbar from '../components/NavBar';
import Footer from '../components/Footer';
import PageShell from '../components/homeComponents/PageShell';
import MediaReveal from '../components/MediaReveal';
import { OrcamentoForm } from './OrcamentoForm';
import { useI18n } from '../lib/LanguageContext';

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const ORCAMENTO_VIDEO = '/videos/orçamento.mp4';

function FormSkeleton() {
  return (
    <div className="mx-auto max-w-3xl mt-10 space-y-6">
      <div className="h-10 w-full rounded-sm bg-black/5" />
      <div className="h-10 w-full rounded-sm bg-black/5" />
      <div className="h-10 w-full rounded-sm bg-black/5" />
    </div>
  );
}

export default function OrcamentoPage() {
  const { t } = useI18n();

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <MediaReveal
            poster="https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80"
            alt="Orçamento"
            priority
            videoSrc={ORCAMENTO_VIDEO}
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">
                {t.pages.quote.label}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                {t.pages.quote.title}
              </h1>
              <p className="mt-2 text-base text-white/80 sm:text-lg">
                {t.pages.quote.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
        <div className="mx-auto max-w-3xl pt-8 sm:pt-10">
          <a href="/orcamento/consultar" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm font-semibold text-black/75 transition-colors hover:border-rose-600/30 hover:text-rose-600">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            Consultar estado do pedido
          </a>
        </div>
        <Suspense fallback={<FormSkeleton />}>
          <OrcamentoForm />
        </Suspense>
      </section>
    </PageShell>
  );
}
