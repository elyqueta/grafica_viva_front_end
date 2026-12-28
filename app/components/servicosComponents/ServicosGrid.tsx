'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SERVICES, localizeService, type ServiceItem } from '../../data/servicos';
import { PROJECTS, type PortfolioCard } from '../../data/portfolio';
import { fetchProjetos, fetchServicos } from '../../lib/cms';
import { useCmsLista } from '../../lib/useCms';
import { usePaginacaoScroll } from '../../lib/usePaginacaoScroll';
import { SkeletonListaServicos } from '../Skeletons';
import { AvisoReserva, EstadoConteudo } from '../EstadoConteudo';
import RelatedProjects from './RelatedProjects';
import CardArrow from '../CardArrow';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';
import PlaceholderImagem from '../editor/PlaceholderImagem';

gsap.registerPlugin(ScrollTrigger);

// Ritmo editorial: grande + compacto, depois um bloco largo, repetindo-se
// indefinidamente. Nunca depende de SERVICES.length ser um número fixo.
const SPAN_PATTERN = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-12'];
const HEIGHT_PATTERN = [
  'h-[62vh] lg:h-[74vh]',
  'h-[62vh] lg:h-[74vh]',
  'h-[55vh] lg:h-[58vh]',
];

export default function ServicosGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const { estado, dados: baseServices, recarregar } = useCmsLista<ServiceItem>(fetchServicos, SERVICES);
  const [baseProjects, setBaseProjects] = useState<PortfolioCard[]>(PROJECTS);
  useEffect(() => {
    fetchProjetos().then(setBaseProjects).catch(() => undefined);
  }, []);
  const services = baseServices.map((s) => {
    const loc = localizeService(s, locale);
    const overrideImagem = editor?.obterImagemRegisto('servicos', s.slug, 'imagem');
    const imagem = overrideImagem === null ? null : (overrideImagem || loc.image);
    const titulo = editor?.obterCampoRegisto('servicos', s.slug, locale === 'en' ? 'tituloEn' : 'titulo') ?? loc.title;
    const descricao = editor?.obterCampoRegisto('servicos', s.slug, locale === 'en' ? 'descricaoEn' : 'descricao') ?? loc.description;
    return { ...loc, image: imagem ?? '', _imagemNula: imagem === null, title: titulo, description: descricao };
  });
  const { lista: servicesVisiveis, temMais, aCarregarMais, sentinelRef } = usePaginacaoScroll(services, 6, 'servicos');

  useEffect(() => {
    if (!sectionRef.current || estado === 'carregando' || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-servicos-reveal]', {
        opacity: 0,
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      });

      gsap.from('[data-servicos-card]', {
        opacity: 0,
        scale: 1.04,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '[data-servicos-list]',
          start: 'top 85%',
        },
      });

      gsap.from('[data-servicos-caption]', {
        opacity: 0,
        y: 10,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '[data-servicos-list]',
          start: 'top 75%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [estado, servicesVisiveis.length, modoEmbutido]);

  return (
    <section ref={sectionRef} className="relative w-full bg-amber-50 pt-4 lg:pt-6">
      <div className="mx-auto px-6 lg:px-10">
        <div data-servicos-reveal>
          <EditableText id="pages.services.gridLabel" as="p" className="text-xs font-semibold tracking-widest text-black/40">
            {t.pages.services.gridLabel}
          </EditableText>
        </div>
      </div>

      <div className="mx-auto px-6 lg:px-10">
        {estado === 'carregando' && <div className="mt-6"><SkeletonListaServicos /></div>}
        {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os serviços" mensagem="Ocorreu um problema ao ligar à base de conteúdos." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
        {estado === 'vazio' && <EstadoConteudo estado="vazio" titulo="Ainda não há serviços publicados" mensagem="Quando houver serviços publicados, eles vão aparecer aqui." />}
        {estado === 'parcial' && <AvisoReserva mensagem="Não foi possível ligar ao servidor. Estamos a mostrar os serviços de reserva." />}
      </div>

      {estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && (
        <>
          <div
            data-servicos-list
            className="mt-10 grid grid-cols-1 lg:grid-cols-12"
          >
            {servicesVisiveis.map((service, index) => {
              const pattern = index % SPAN_PATTERN.length;
              const relatedProjects = baseProjects.filter(
                (project) => project.serviceId === service.id,
              );
              const base = baseServices.find((s) => s.slug === service.slug);

              return (
                <div key={service.id} data-servicos-card className={SPAN_PATTERN[pattern]}>
                  {modoEdicao ? (
                    <div className={`group relative block w-full overflow-hidden ${HEIGHT_PATTERN[pattern]}`}>
                      {service.image ? (
                        <ImagemComFallback
                          src={service.image}
                          alt={service.title}
                          fill
                          sizes="(min-width: 1024px) 60vw, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        <PlaceholderImagem modoEdicao={modoEdicao} />
                      )}
                      <button
                        type="button"
                        data-editor-allow="true"
                        aria-label={`Editar imagem de ${service.title}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          editor?.seleccionarImagemRegisto('servicos', service.slug, 'imagem', `Serviço › ${service.title}`, e.currentTarget as HTMLElement, base?.image ?? service.image ?? null);
                        }}
                        className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                        title="Editar imagem"
                      />
                      <span className="absolute left-4 top-4 z-10 text-xs font-semibold tracking-widest text-white/80">
                        {service.number}
                      </span>
                    </div>
                  ) : (
                    <Link
                      href={service.href}
                      className={`group relative block w-full overflow-hidden ${HEIGHT_PATTERN[pattern]}`}
                    >
                      {service.image ? (
                        <ImagemComFallback
                          src={service.image}
                          alt={service.title}
                          fill
                          sizes="(min-width: 1024px) 60vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-stone-200" />
                      )}

                      <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/25" />

                      <CardArrow />

                      <span className="absolute left-4 top-4 text-xs font-semibold tracking-widest text-white/80">
                        {service.number}
                      </span>
                    </Link>
                  )}

                  <div data-servicos-caption className="px-6 py-4">
                    <p className="text-base font-semibold text-black sm:text-lg">
                      {service.title}
                    </p>
                    <p className="mt-1 text-sm text-black/60">{service.description}</p>
                    <p className="mt-2 text-xs text-black/45">
                      {service.items.join(' · ')}
                    </p>
                    {modoEdicao && (
                      <button
                        type="button"
                        data-editor-allow="true"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          editor?.seleccionarTextoRegisto('servicos', service.slug, `Serviço › ${service.title}`, e.currentTarget as HTMLElement, {
                            titulo: editor?.obterCampoRegisto('servicos', service.slug, 'titulo') ?? (base?.title ?? ''),
                            tituloEn: editor?.obterCampoRegisto('servicos', service.slug, 'tituloEn') ?? (base?.titleEn ?? ''),
                            descricao: editor?.obterCampoRegisto('servicos', service.slug, 'descricao') ?? (base?.description ?? ''),
                            descricaoEn: editor?.obterCampoRegisto('servicos', service.slug, 'descricaoEn') ?? (base?.descriptionEn ?? ''),
                            categoria: editor?.obterCampoRegisto('servicos', service.slug, 'categoria') ?? (base?.category ?? ''),
                            categoriaEn: editor?.obterCampoRegisto('servicos', service.slug, 'categoriaEn') ?? (base?.categoryEn ?? ''),
                          });
                        }}
                        className="mt-3 inline-flex cursor-pointer rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"
                      >
                        Editar texto
                      </button>
                    )}

                    <RelatedProjects projects={relatedProjects} />
                  </div>
                </div>
              );
            })}
          </div>
          {temMais && (
            <div ref={sentinelRef} className="mx-auto mt-6 px-6 lg:px-10">
              {aCarregarMais && <SkeletonListaServicos />}
            </div>
          )}
        </>
      )}
    </section>
  );
}
