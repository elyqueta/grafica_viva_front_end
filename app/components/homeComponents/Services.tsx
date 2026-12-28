'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import { localizeProject, type PortfolioCard } from '../../data/portfolio';
import { fetchProjetos } from '../../lib/cms';
import { ORCAMENTO_LINK } from '../../lib/constants';
import AccordionGallery from '../AccordionGallery/AccordionGallery';
import { useI18n } from '../../lib/LanguageContext';
import EditableText from '../editor/EditableText';
import { useEditor } from '../editor/ContentProvider';
import PlaceholderImagem from '../editor/PlaceholderImagem';


export default function Services() {
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const [baseProjects, setBaseProjects] = useState<PortfolioCard[]>([]);
  const [carregando, setCarregando] = useState(true);
  useEffect(() => { fetchProjetos().then((d) => setBaseProjects(Array.isArray(d) ? d : [])).catch(() => undefined).finally(() => setCarregando(false)); }, []);
  const projectItems = baseProjects.slice(0, 5).map((p) => {
    const project = localizeProject(p, locale);
    const override = editor?.obterImagemRegisto('projetos', project.slug, 'imagem');
    const imagem = override === null ? null : (override || project.image);
    return {
      slug: project.slug,
      image: imagem,
      label: project.title,
      alt: project.title,
      link: `/portfolio/${project.slug}`,
    };
  });
  const items = projectItems.map(({ image, label, alt, link }) => ({ image: image || '', label, alt, link }));

  return (
    <section id="servicos" className="relative w-full bg-amber-50">
      <div className="mx-auto max-w-7xl px-6 pt-24 lg:px-10">
        <EditableText id="home.projects.label" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.home.projects.label}</EditableText>
        <EditableText id="home.projects.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.projects.title}</EditableText>
        <EditableText id="home.projects.subtitle" as="p" className="mt-4 max-w-xl text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.projects.subtitle}</EditableText>
      </div>

      <div className="mx-auto mt-12 max-w-7xl px-6 lg:px-10">
        {carregando && baseProjects.length === 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-sm bg-black/10" />
            ))}
          </div>
        ) : modoEdicao ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {projectItems.map((p) => (
              <div key={p.slug} className="relative aspect-[4/5] overflow-hidden rounded-sm bg-stone-100">
                {p.image ? (
                  <ImagemComFallback src={p.image} alt={p.alt} fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
                ) : (
                  <PlaceholderImagem modoEdicao={modoEdicao} />
                )}
                <button
                  type="button"
                  data-editor-allow="true"
                  aria-label={`Editar imagem de ${p.label}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('projetos', p.slug, 'imagem', `Projecto › ${p.label}`, e.currentTarget as HTMLElement, baseProjects.find((bp)=>bp.slug===p.slug)?.image ?? p.image ?? null); }}
                  className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                  title="Editar imagem"
                />
                <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/70 to-transparent p-3">
                  <p className="text-xs font-semibold text-white">{editor?.obterCampoRegisto('projetos', p.slug, 'titulo') ?? p.label}</p>
                  <p className="text-[10px] text-white/75">{editor?.obterCampoRegisto('projetos', p.slug, 'categoria') ?? (baseProjects.find((bp)=>bp.slug===p.slug)?.category ?? '')}</p>
                  <button
                    type="button"
                    data-editor-allow="true"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); const base = baseProjects.find((bp) => bp.slug === p.slug); editor?.seleccionarTextoRegisto('projetos', p.slug, `Projecto › ${p.label}`, e.currentTarget as HTMLElement, { titulo: editor?.obterCampoRegisto('projetos', p.slug, 'titulo') ?? (base?.title ?? ''), tituloEn: editor?.obterCampoRegisto('projetos', p.slug, 'tituloEn') ?? (base?.titleEn ?? ''), categoria: editor?.obterCampoRegisto('projetos', p.slug, 'categoria') ?? (base?.category ?? ''), categoriaEn: editor?.obterCampoRegisto('projetos', p.slug, 'categoriaEn') ?? (base?.categoryEn ?? '') }); }}
                    className="mt-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-black hover:bg-white"
                  >Editar texto</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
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
        )}
      </div>

      <div className="mx-auto mt-12 max-w-7xl px-6 pb-4 text-center lg:px-10">
        <Link
          href={ORCAMENTO_LINK}
          className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          <EditableText id="home.projects.cta" as="span" tipo="botao">{t.home.projects.cta}</EditableText>
        </Link>
      </div>
    </section>
  );
}
