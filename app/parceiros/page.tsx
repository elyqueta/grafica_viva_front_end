'use client';

import Navbar from '../components/NavBar';
import Footer from '../components/Footer';
import PageShell from '../components/homeComponents/PageShell';
import MediaReveal from '../components/MediaReveal';
import { PARTNERS, localizePartner, type Partner } from '../data/partners';
import { fetchParceiros } from '../lib/cms';
import { useCmsLista } from '../lib/useCms';
import { AvisoReserva, EstadoConteudo } from '../components/EstadoConteudo';
import { SkeletonListaParceiros } from '../components/Skeletons';
import { usePaginacaoScroll } from '../lib/usePaginacaoScroll';
import Image from 'next/image';
import Link from 'next/link';
import { useI18n } from '../lib/LanguageContext';

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const PARCEIROS_HERO_VIDEO = '/videos/parceiros.mp4';

export default function ParceirosPage() {
  const { locale } = useI18n();
  const { estado, dados: basePartners, recarregar } = useCmsLista<Partner>(fetchParceiros, PARTNERS);
  const partners = basePartners.map((p) => localizePartner(p, locale));
  const { lista: partnersVisiveis, temMais, aCarregarMais, sentinelRef } = usePaginacaoScroll(partners, 6, 'parceiros');
  const copy = locale === 'en' ? {
    label: '[partners]',
    title: 'Brands that trust Gráfica Viva',
    subtitle: 'Meet our partners and learn how we collaborate.',
  } : {
    label: '[parceiros]',
    title: 'Marcas que confiam na Gráfica Viva',
    subtitle: 'Conheça os nossos parceiros e saiba como colaboramos.',
  };

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <MediaReveal
            poster="https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1600&q=80"
            alt="Parceiros"
            priority
            videoSrc={PARCEIROS_HERO_VIDEO}
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70 fade-up-soft" style={{animationDelay:'40ms'}}>
                {copy.label}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl fade-up-soft" style={{animationDelay:'120ms'}}>
                {copy.title}
              </h1>
              <p className="mt-2 text-base text-white/80 sm:text-lg fade-up-soft" style={{animationDelay:'200ms'}}>
                {copy.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pt-16 pb-16 lg:px-10 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          {estado === 'carregando' && <SkeletonListaParceiros qtd={6} />}
          {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os parceiros" mensagem="Ocorreu um problema ao ligar à base de conteúdos." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
          {estado === 'vazio' && <EstadoConteudo estado="vazio" titulo="Ainda não há parceiros publicados" mensagem="Quando houver parceiros publicados, eles vão aparecer aqui." />}
          {estado === 'parcial' && <AvisoReserva mensagem="Não foi possível ligar ao servidor. Estamos a mostrar os parceiros de reserva." />}
          {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {partnersVisiveis.map((partner, index) => (
              <Link
                key={partner.slug}
                href={`/parceiros/${partner.slug}`}
                className="group flex flex-col rounded-sm border border-black/5 bg-white p-5 transition-colors hover:border-rose-600/30 hover:shadow-sm fade-up-soft"
                style={{animationDelay: `${Math.min(index * 70, 500)}ms`}}
              >
                <div className="relative mx-auto mb-4 h-20 w-full">
                  <Image
                    src={partner.logo}
                    alt={partner.name}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 35vw, 80vw"
                    className="object-contain"
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold tracking-widest text-black/40">
                    [{partner.category}]
                  </p>
                  <p className="mt-1 text-sm font-semibold text-black sm:text-base">
                    {partner.name}
                  </p>
                  <p className="mt-2 text-xs text-black/60 line-clamp-3">
                    {partner.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          )}
          {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && temMais && (
            <div ref={sentinelRef} className="mt-10">
              {aCarregarMais && <SkeletonListaParceiros qtd={3} />}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
