'use client';

import Link from 'next/link';
import { Pencil } from 'lucide-react';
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
import { ContentProvider, useEditor } from '../../components/editor/ContentProvider';
import EditableText from '../../components/editor/EditableText';
import PlaceholderImagem from '../../components/editor/PlaceholderImagem';
import type { EditorRascunho } from '../../lib/editor-types';
import { normalizarGaleria } from '../../data/blog';

type Props = {
  project: PortfolioCard | null;
  service?: ServiceItem;
  relatedProjects: PortfolioCard[];
  notFound?: boolean;
  publicado: EditorRascunho | null;
  modoEmbutidoInicial?: boolean;
};

function Conteudo({ project, service, relatedProjects, notFound }: Omit<Props, 'publicado' | 'modoEmbutidoInicial'>) {
  const { locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const pBase = project ? localizeProject(project, locale) : null;
  const p = pBase && project ? (() => {
    const imgOverride = editor?.obterImagemRegisto('projetos', project.slug, 'imagem');
    const imagem = imgOverride === null ? '' : (imgOverride || pBase.image);
    const titulo = editor?.obterCampoRegisto('projetos', project.slug, locale === 'en' ? 'tituloEn' : 'titulo') ?? pBase.title;
    const categoria = editor?.obterCampoRegisto('projetos', project.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? pBase.category;
    const cliente = editor?.obterCampoRegisto('projetos', project.slug, 'cliente') ?? pBase.client;
    const objectivo = editor?.obterCampoRegisto('projetos', project.slug, locale === 'en' ? 'objectivoEn' : 'objectivo') ?? pBase.objective;
    const solucaoRaw = editor?.obterCampoRegisto('projetos', project.slug, locale === 'en' ? 'solucaoEn' : 'solucao');
    const solution = typeof solucaoRaw === 'string'
      ? solucaoRaw.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)
      : pBase.solution;
    const galeriaRaw = editor?.obterCampoRegisto('projetos', project.slug, 'galeria');
    let gallery = normalizarGaleria(pBase.gallery);
    if (typeof galeriaRaw === 'string') {
      try { const arr = JSON.parse(galeriaRaw); if (Array.isArray(arr)) gallery = normalizarGaleria(arr); } catch {}
    }
    return { ...pBase, title: titulo, category: categoria, client: cliente, objective: objectivo, image: imagem, solution: solution.length > 0 ? solution : pBase.solution, gallery };
  })() : null;

  const localizedService = service ? localizeService(service, locale) : undefined;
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

  if (notFound || !p || !project) {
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

  const proj = project;
  function abrirTexto(el: HTMLElement, campos?: 'geral' | 'objectivo' | 'solucao') {
    const base = {
      titulo: proj.title,
      tituloEn: proj.titleEn ?? '',
      categoria: proj.category,
      categoriaEn: proj.categoryEn ?? '',
      cliente: proj.client,
      objectivo: proj.objective ?? '',
      objectivoEn: proj.objectiveEn ?? '',
      solucao: (proj.solution ?? []).join('\n\n'),
      solucaoEn: (proj.solutionEn ?? []).join('\n\n'),
    };
    const textos: Record<string, string> = campos === 'objectivo'
      ? { objectivo: base.objectivo, objectivoEn: base.objectivoEn }
      : campos === 'solucao'
      ? { solucao: base.solucao, solucaoEn: base.solucaoEn }
      : base;
    const rotulo = campos === 'objectivo' ? `Objectivo › ${proj.title}` : campos === 'solucao' ? `Solução › ${proj.title}` : `Projecto › ${proj.title}`;
    editor?.seleccionarTextoRegisto('projetos', proj.slug, rotulo, el, textos);
  }

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <div className="absolute inset-0">
            {p.image ? (
              <MediaReveal poster={p.image} alt={p.title} priority videoSrc={p.category === 'Serviços gráficos' || p.category === 'Graphic services' || p.category === 'Brindes personalizados' || p.category === 'Personalised gifts' ? '/videos/portfolio-individual.mp4' : undefined} className="absolute inset-0" />
            ) : (
              <div className="absolute inset-0 bg-stone-200"><PlaceholderImagem modoEdicao={modoEdicao} /></div>
            )}
            {modoEdicao && (
              <button type="button" data-editor-allow="true" aria-label="Editar imagem do projecto" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('projetos', proj.slug, 'imagem', `Projecto › ${proj.title}`, e.currentTarget as HTMLElement, p.image || null); }} className="absolute inset-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70" title="Editar imagem" />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
          <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <EditableText id="pages.portfolioDetail.projectLabel" as="p" className="text-xs font-semibold tracking-widest text-white/70">{copy.projectLabel}</EditableText>
              <h1 onClick={modoEdicao ? (e) => abrirTexto(e.currentTarget as HTMLElement, 'geral') : undefined} className={`mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl ${modoEdicao ? 'cursor-pointer ring-1 ring-dashed ring-white/30 ring-offset-2 ring-offset-transparent hover:ring-rose-400' : ''}`}>{p.title}</h1>
              <p onClick={modoEdicao ? (e) => abrirTexto(e.currentTarget as HTMLElement, 'geral') : undefined} className={`mt-2 text-base font-semibold text-white/90 sm:text-lg ${modoEdicao ? 'cursor-pointer ring-1 ring-dashed ring-white/20 ring-offset-2 ring-offset-transparent hover:ring-rose-400' : ''}`}>{p.client}</p>
              {modoEdicao && <button type="button" data-editor-allow="true" onClick={(e) => abrirTexto(e.currentTarget as HTMLElement, 'geral')} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/35"><Pencil className="h-3 w-3" /> Editar projecto</button>}
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className={`text-xs font-semibold tracking-widest text-black/40 ${modoEdicao ? 'cursor-pointer' : ''}`} onClick={modoEdicao ? (e) => abrirTexto(e.currentTarget as HTMLElement, 'geral') : undefined}>[{p.category}]</p>
            {localizedService && <span className="text-xs text-black/40">·</span>}
            {localizedService && <p className="text-xs text-black/60">{localizedService.title}</p>}
          </div>

          <div className="mt-12">
            <EditableText id="pages.portfolioDetail.objectiveLabel" as="h2" className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.objective}</EditableText>
            <p data-editor-allow="true" onClick={modoEdicao ? (e) => abrirTexto(e.currentTarget as HTMLElement, 'objectivo') : undefined} className={`mt-4 text-base leading-relaxed text-black/70 sm:text-lg ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 hover:ring-rose-400' : ''}`}>{p.objective}</p>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between gap-4">
            <EditableText id="pages.portfolioDetail.solutionLabel" as="h2" className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.solution}</EditableText>
            {modoEdicao && <button type="button" data-editor-allow="true" onClick={(e) => abrirTexto(e.currentTarget as HTMLElement, 'solucao')} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"><Pencil className="h-3 w-3" /> Editar solução</button>}
          </div>
          <div data-editor-allow="true" className={`mt-8 space-y-6 ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 p-2 hover:ring-rose-400' : ''}`} onClick={modoEdicao ? (e) => abrirTexto(e.currentTarget as HTMLElement, 'solucao') : undefined}>
            {p.solution.map((paragraph, i) => (
              <p key={`${i}-${paragraph.slice(0, 30)}`} className="text-base leading-relaxed text-black/70 sm:text-lg">{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {(p.gallery.length > 0 || modoEdicao) && (
        <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
          <div className="mx-auto max-w-7xl">
            <EditableText id="pages.portfolioDetail.galleryLabel" as="p" className="text-xs font-semibold tracking-widest text-black/40">{copy.gallery}</EditableText>
            <EditableText id="pages.portfolioDetail.galleryTitle" as="h2" className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.galleryTitle}</EditableText>
            <div className="mt-10">
              {modoEdicao ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {p.gallery.map((img, idx) => (
                      <div key={`${img.src}-${idx}`} className="overflow-hidden rounded-sm border border-black/10 bg-white">
                        <button type="button" data-editor-allow="true" onClick={(e) => { editor?.seleccionarImagemRegisto('projetos', proj.slug, 'galeria', `Galeria do projecto › imagem ${idx + 1}`, e.currentTarget as HTMLElement, img.src, idx, normalizarGaleria(proj.gallery)); }} className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-stone-100 text-left">
                          <ImagemComFallback src={img.src} alt={img.legenda || p.title} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/35">
                            <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-black opacity-0 shadow-sm transition-opacity group-hover:opacity-100">Substituir imagem</span>
                          </div>
                        </button>
                        <div className="space-y-2 p-3">
                          <input type="text" data-editor-allow="true" value={img.legenda ?? ''} onChange={(e) => { const atual = p.gallery.map((g) => ({ ...g })); atual[idx] = { ...atual[idx], legenda: e.target.value }; editor?.actualizarCampoRegisto('projetos', proj.slug, 'galeria', JSON.stringify(atual)); }} placeholder="Epígrafe (PT)" className="w-full rounded-sm border border-black/15 px-3 py-2 text-sm text-black outline-none focus:border-rose-400" />
                          <input type="text" data-editor-allow="true" value={img.legendaEn ?? ''} onChange={(e) => { const atual = p.gallery.map((g) => ({ ...g })); atual[idx] = { ...atual[idx], legendaEn: e.target.value }; editor?.actualizarCampoRegisto('projetos', proj.slug, 'galeria', JSON.stringify(atual)); }} placeholder="Caption (EN)" className="w-full rounded-sm border border-black/15 px-3 py-2 text-sm text-black outline-none focus:border-rose-400" />
                          <button type="button" data-editor-allow="true" onClick={() => { const atual = p.gallery.filter((_, i) => i !== idx); editor?.actualizarCampoRegisto('projetos', proj.slug, 'galeria', JSON.stringify(atual)); }} className="cursor-pointer text-xs font-semibold text-rose-700 hover:text-rose-800">Remover imagem</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" data-editor-allow="true" onClick={(e) => { editor?.seleccionarImagemRegisto('projetos', proj.slug, 'galeria', `Galeria do projecto › nova imagem`, e.currentTarget as HTMLElement, null, p.gallery.length, normalizarGaleria(proj.gallery)); }} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black/75 hover:bg-black/5">
                    + Adicionar imagem
                  </button>
                </div>
              ) : (
                <GaleriaImagens imagens={p.gallery.map((img) => ({ src: img.src, alt: img.legenda || p.title, legenda: locale === 'en' ? (img.legendaEn || img.legenda) : (img.legenda || img.legendaEn) }))} />
              )}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-4xl">
            <EditableText id="pages.portfolioDetail.relatedLabel" as="p" className="text-xs font-semibold tracking-widest text-black/40">{copy.related}</EditableText>
            <EditableText id="pages.portfolioDetail.relatedTitle" as="h2" className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.relatedTitle}</EditableText>
            <div className="mt-10">
              <RelatedProjects projects={related} asDetailLinks />
            </div>
          </div>
        </section>
      )}

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <EditableText id="pages.portfolioDetail.ctaTitle" as="h2" className="text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{copy.ctaTitle}</EditableText>
          <EditableText id="pages.portfolioDetail.ctaSubtitle" as="p" className="mt-6 text-base text-black/60 sm:text-lg">{copy.ctaSubtitle}</EditableText>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={ORCAMENTO_LINK} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <EditableText id="pages.portfolioDetail.quoteCta" as="span" tipo="botao">{copy.quote}</EditableText>
            </Link>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              <EditableText id="pages.portfolioDetail.whatsappCta" as="span" tipo="botao">{copy.whatsapp}</EditableText>
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default function ProjectDetailClient({ publicado, modoEmbutidoInicial, ...props }: Props) {
  return (
    <ContentProvider pagina="portfolio-detalhe" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <Conteudo {...props} />
    </ContentProvider>
  );
}
