'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { localizePartner, type Partner } from '../../data/partners';
import { fetchParceirosPagina } from '../../lib/cms';
import { EstadoConteudo } from '../EstadoConteudo';
import { SkeletonListaParceiros } from '../Skeletons';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import ImagemComFallback from '../ImagemComFallback';
import PlaceholderImagem from '../editor/PlaceholderImagem';

export default function ParceirosGrid() {
  const { locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const [basePartners, setBasePartners] = useState<Partner[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'sucesso' | 'vazio' | 'erro'>('carregando');
  const [cursor, setCursor] = useState<string | null>(null);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const carregar = async (c?: string | null, append = false) => {
    if (append) setACarregarMais(true); else setEstado('carregando');
    try {
      const r = await fetchParceirosPagina({ limite: 6, cursor: c ?? undefined });
      setBasePartners((prev) => append ? [...prev, ...r.items] : r.items);
      setCursor(r.nextCursor);
      if (!append && r.items.length === 0) setEstado('vazio'); else setEstado('sucesso');
    } catch {
      if (!append) setEstado('erro');
    } finally {
      setACarregarMais(false);
    }
  };

  useEffect(() => { void carregar(); }, []);
  useEffect(() => {
    if (!cursor || aCarregarMais) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => { if (entries[0]?.isIntersecting) void carregar(cursor, true); }, { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cursor, aCarregarMais]);

  const recarregar = () => { void carregar(); };

  const partners = basePartners.map((p) => {
    const loc = localizePartner(p, locale);
    const logoOverride = editor?.obterImagemRegisto('parceiros', p.slug, 'logo');
    const logo = logoOverride === null ? '' : (logoOverride || loc.logo);
    const nome = editor?.obterCampoRegisto('parceiros', p.slug, 'nome') ?? loc.name;
    const categoria = editor?.obterCampoRegisto('parceiros', p.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? loc.category;
    const descricao = editor?.obterCampoRegisto('parceiros', p.slug, locale === 'en' ? 'descricaoEn' : 'descricao') ?? loc.description;
    return { ...loc, name: nome, category: categoria, description: descricao, logo, _original: p };
  });

  const temMais = !!cursor;
  const lista = modoEdicao ? partners : partners;

  function abrirLogo(partner: (typeof partners)[number], el: HTMLElement) {
    editor?.seleccionarImagemRegisto('parceiros', partner.slug, 'logo', `Parceiro › ${partner.name}`, el, partner._original.logo || null);
  }

  function abrirTexto(partner: (typeof partners)[number], el: HTMLElement) {
    editor?.seleccionarTextoRegisto('parceiros', partner.slug, `Parceiro › ${partner.name}`, el, {
      nome: partner._original.name,
      categoria: partner._original.category,
      categoriaEn: partner._original.categoryEn ?? '',
      descricao: partner._original.description,
      descricaoEn: partner._original.descriptionEn ?? '',
    });
  }

  return (
    <section className="relative w-full bg-amber-50 px-6 pt-16 pb-16 lg:px-10 lg:pt-24 lg:pb-24">
      <div className="mx-auto max-w-7xl">
        {estado === 'carregando' && <SkeletonListaParceiros qtd={6} />}
        {estado === 'erro' && <EstadoConteudo estado="erro" titulo="Não foi possível carregar os parceiros" mensagem="Ocorreu um problema ao ligar à base de conteúdos." acao={{ label: 'Tentar novamente', onClick: recarregar }} />}
        {estado === 'vazio' && !modoEdicao && <EstadoConteudo estado="vazio" titulo="Ainda não há parceiros publicados" mensagem="Quando houver parceiros publicados, eles vão aparecer aqui." />}

        {(estado === 'sucesso' || (modoEdicao && estado !== 'carregando' && estado !== 'erro')) && lista.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {lista.map((partner, index) => {
              const conteudo = (
                <>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-50">
                    {partner.logo ? (
                      <ImagemComFallback
                        src={partner.logo}
                        alt={partner.name}
                        fill
                        sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 40vw, 90vw"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PlaceholderImagem modoEdicao={modoEdicao} className="absolute inset-0 h-full w-full" />
                    )}
                    {modoEdicao && (
                      <button
                        type="button"
                        data-editor-allow="true"
                        aria-label={`Editar logo de ${partner.name}`}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirLogo(partner, e.currentTarget as HTMLElement); }}
                        className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                        title="Editar logo"
                      />
                    )}
                  </div>
                  <div className="p-5 text-left">
                    <p className="text-xs font-semibold tracking-widest text-black/40">
                      [{partner.category}]
                    </p>
                    <p className="mt-1 text-base font-semibold text-black sm:text-lg">
                      {partner.name}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-black/60 line-clamp-3">
                      {partner.description}
                    </p>
                    {modoEdicao && (
                      <button
                        type="button"
                        data-editor-allow="true"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(partner, e.currentTarget as HTMLElement); }}
                        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"
                      >
                        <Pencil className="h-3 w-3" /> Editar texto
                      </button>
                    )}
                  </div>
                </>
              );

              if (modoEdicao) {
                return (
                  <div
                    key={partner.slug}
                    className="group flex flex-col overflow-hidden rounded-sm border border-black/10 bg-white"
                  >
                    {conteudo}
                  </div>
                );
              }

              return (
                <Link
                  key={partner.slug}
                  href={`/parceiros/${partner.slug}`}
                  className={`group flex flex-col overflow-hidden rounded-sm border border-black/10 bg-white transition-all hover:border-rose-600/30 hover:shadow-sm ${modoEmbutido ? '' : 'fade-up-soft'}`}
                  style={modoEmbutido ? undefined : { animationDelay: `${Math.min(index * 70, 500)}ms` }}
                >
                  {conteudo}
                </Link>
              );
            })}
          </div>
        )}
        {!modoEdicao && estado !== 'carregando' && estado !== 'erro' && estado !== 'vazio' && temMais && (
          <div ref={sentinelRef} className="mt-10">
            {aCarregarMais && <SkeletonListaParceiros qtd={3} />}
          </div>
        )}
      </div>
    </section>
  );
}
