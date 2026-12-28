'use client';

import Link from 'next/link';
import { Pencil } from 'lucide-react';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import MediaReveal from '../../components/MediaReveal';
import SplashCursor from '../../components/SplashCursor/SplashCursor';
import PlaceholderImagem from '../../components/editor/PlaceholderImagem';
import EditableText from '../../components/editor/EditableText';
import { ContentProvider, useEditor } from '../../components/editor/ContentProvider';
import { useEffect, useState } from 'react';
import { useI18n } from '../../lib/LanguageContext';
import { localizePartner, type Partner } from '../../data/partners';
import type { EditorRascunho } from '../../lib/editor-types';

const PARCEIRO_VIDEO = '/videos/parceiro-individual.mp4';

function NaoEncontrado() {
  const { locale } = useI18n();
  const copy = locale === 'en' ? {
    notFoundTitle: 'Partner not found',
    notFoundDesc: 'The partner you are looking for does not exist or was removed.',
    notFoundCta: 'View all partners',
  } : {
    notFoundTitle: 'Parceiro não encontrado',
    notFoundDesc: 'O parceiro que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os parceiros',
  };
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

function PartnerDetailInner({ partner }: { partner: Partner }) {
  const { locale, t } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const p = localizePartner(partner, locale);
  const nome = editor?.obterCampoRegisto('parceiros', partner.slug, 'nome') ?? p.name;
  const categoria = editor?.obterCampoRegisto('parceiros', partner.slug, locale === 'en' ? 'categoriaEn' : 'categoria') ?? p.category;
  const descricao = editor?.obterCampoRegisto('parceiros', partner.slug, locale === 'en' ? 'descricaoEn' : 'descricao') ?? p.description;
  const contactEmail = editor?.obterCampoRegisto('parceiros', partner.slug, 'contactEmail') ?? p.contactEmail;
  const contactPhone = editor?.obterCampoRegisto('parceiros', partner.slug, 'contactPhone') ?? p.contactPhone;
  const url = editor?.obterCampoRegisto('parceiros', partner.slug, 'url') ?? p.url;

  const logoOverride = editor?.obterImagemRegisto('parceiros', partner.slug, 'logo');
  const logo = logoOverride === null ? '' : (logoOverride || p.logo);

  const videoRegisto = editor?.obterImagemRegisto('parceiros', partner.slug, 'video');
  const videoGlobalCampo = editor?.obterImagem('pages.partnerDetail.heroVideo');
  const videoGlobal = videoGlobalCampo && 'url' in videoGlobalCampo ? (videoGlobalCampo.url as string | null | undefined) : undefined;
  const videoParceiro = videoRegisto !== undefined ? videoRegisto : undefined; // string/null/undefined
  const videoEscolhido = videoParceiro !== undefined ? videoParceiro : (videoGlobal !== undefined ? videoGlobal : PARCEIRO_VIDEO);
  const videoAtivo = modoEmbutido ? undefined : (videoEscolhido === null ? undefined : videoEscolhido);

  const [logoBg, setLogoBg] = useState<string | null>(null);
  useEffect(() => {
    if (!logo) { setLogoBg(null); return; }
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 8; c.height = 8;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 8, 8);
        const pts = [[0,0],[7,0],[0,7],[7,7],[3,0],[0,3],[7,3],[3,7]];
        let r = 0, g = 0, b = 0, n = 0;
        for (const [x, y] of pts) {
          const d = ctx.getImageData(x, y, 1, 1).data;
          r += d[0]; g += d[1]; b += d[2]; n++;
        }
        setLogoBg(`rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`);
      } catch { setLogoBg(null); }
    };
    img.onerror = () => setLogoBg(null);
    img.src = logo;
  }, [logo]);

  function abrirTexto(el: HTMLElement) {
    editor?.seleccionarTextoRegisto('parceiros', partner.slug, `Parceiro › ${nome}`, el, {
      nome: partner.name,
      categoria: partner.category,
      categoriaEn: partner.categoryEn ?? '',
      descricao: partner.description,
      descricaoEn: partner.descriptionEn ?? '',
    });
  }

  function abrirContactos(el: HTMLElement) {
    editor?.seleccionarTextoRegisto('parceiros', partner.slug, `Parceiro › ${nome} › Contactos`, el, {
      url: partner.url,
      contactEmail: partner.contactEmail,
      contactPhone: partner.contactPhone,
    });
  }

  function abrirLogo(el: HTMLElement) {
    editor?.seleccionarImagemRegisto('parceiros', partner.slug, 'logo', `Parceiro › ${nome} › Logótipo`, el, partner.logo || null);
  }

  return (
    <PageShell footer={<Footer />}>
      <Navbar />
      <section className="relative w-full bg-black">
        <div className="relative w-full overflow-hidden aspect-[4/5] max-h-[82svh] sm:aspect-auto sm:max-h-none sm:h-[65vh] lg:h-[75vh]" style={logo ? { backgroundColor: logoBg ?? '#f5f5f4' } : undefined}>
          <div className="absolute inset-0">
            {logo ? (
              <>
                {/* Mobile: logótipo inteiro, centrado acima do texto */}
                <div className="absolute inset-x-0 top-0 bottom-[40%] sm:hidden">
                  <MediaReveal poster={logo} alt={nome} priority videoSrc={undefined} className="absolute inset-0" fit="contain" />
                </div>
                {/* Mobile: vídeo (se existir) cobre toda a hero */}
                {videoAtivo && (
                  <div className="absolute inset-0 sm:hidden">
                    <MediaReveal poster={logo} alt={nome} priority={false} videoSrc={videoAtivo} className="absolute inset-0" />
                  </div>
                )}
                {/* Desktop/tablet: sem alterações */}
                <div className="absolute inset-0 hidden sm:block">
                  <MediaReveal poster={logo} alt={nome} priority videoSrc={videoAtivo} className="absolute inset-0" />
                </div>
              </>
            ) : (
              <div className="absolute inset-0 bg-stone-200">
                <PlaceholderImagem modoEdicao={modoEdicao} onAdicionar={() => {
                  const el = document.querySelector('[data-editor-partner-logo]') as HTMLElement | null;
                  if (el) abrirLogo(el);
                }} />
              </div>
            )}
            {modoEdicao && (
              <>
                <button
                  type="button"
                  data-editor-allow="true"
                  data-editor-partner-logo
                  aria-label="Editar logótipo do parceiro"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirLogo(e.currentTarget as HTMLElement); }}
                  className="absolute inset-0 z-[5] cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-400/70"
                  title="Editar logótipo"
                />
                <div className="absolute right-4 top-28 z-40 flex flex-col items-end gap-2 sm:top-32 lg:right-6 lg:top-36">
                  <button
                    type="button"
                    data-editor-allow="true"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      editor?.seleccionarImagemRegisto('parceiros', partner.slug, 'video', `Parceiro › ${nome} › Vídeo de fundo (só este)`, e.currentTarget as HTMLElement, videoParceiro === null ? null : (videoParceiro || null));
                    }}
                    className="cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white"
                  >
                    Vídeo só deste parceiro
                  </button>
                  <button
                    type="button"
                    data-editor-allow="true"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      editor?.seleccionar('pages.partnerDetail.heroVideo', 'imagem', e.currentTarget as HTMLElement, videoGlobal === null ? null : (videoGlobal || PARCEIRO_VIDEO));
                    }}
                    className="cursor-pointer rounded-full border border-black/15 bg-white/90 px-3 py-2 text-xs font-semibold text-black shadow-sm hover:bg-white"
                  >
                    Vídeo de todos os parceiros
                  </button>
                </div>
              </>
            )}
          </div>
          {/* Degradê: no mobile só na zona do texto (não tapa o logótipo) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/85 via-black/45 to-transparent sm:inset-0 sm:h-auto sm:from-black/75 sm:via-black/20 sm:to-transparent" />
          {!modoEmbutido && !modoEdicao && <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />}
          <div className={`absolute inset-x-0 bottom-0 z-10 px-6 pb-8 sm:pb-10 lg:px-10 lg:pb-16 ${modoEdicao ? 'pointer-events-none' : ''}`}>
            <div className="mx-auto max-w-4xl">
              <p
                className={`text-xs font-semibold tracking-widest text-white/70 ${modoEdicao ? 'pointer-events-auto cursor-pointer rounded-sm outline-none ring-1 ring-dashed ring-white/20 hover:ring-rose-300' : ''}`}
                onClick={modoEdicao ? (e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(e.currentTarget as HTMLElement); } : undefined}
                data-editor-allow={modoEdicao ? 'true' : undefined}
              >
                [{categoria}]
              </p>
              <h1
                className={`mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl ${modoEdicao ? 'pointer-events-auto cursor-pointer rounded-sm outline-none ring-1 ring-dashed ring-white/20 hover:ring-rose-300' : ''}`}
                onClick={modoEdicao ? (e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(e.currentTarget as HTMLElement); } : undefined}
                data-editor-allow={modoEdicao ? 'true' : undefined}
              >
                {nome}
              </h1>
              {modoEdicao && (
                <button
                  type="button"
                  data-editor-allow="true"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(e.currentTarget as HTMLElement); }}
                  className="pointer-events-auto mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/35"
                >
                  <Pencil className="h-3 w-3" /> Editar nome e descrição
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <EditableText id="pages.partnerDetail.about" as="h2" className="text-2xl font-extrabold leading-tight text-black sm:text-3xl">
            {t.pages.partnerDetail.about}
          </EditableText>
          <p
            className={`mt-4 text-base leading-relaxed text-black/70 sm:text-lg ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 hover:ring-rose-600/50' : ''}`}
            onClick={modoEdicao ? (e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(e.currentTarget as HTMLElement); } : undefined}
            data-editor-allow={modoEdicao ? 'true' : undefined}
          >
            {descricao}
          </p>
          {modoEdicao && (
            <button
              type="button"
              data-editor-allow="true"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirTexto(e.currentTarget as HTMLElement); }}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"
            >
              <Pencil className="h-3 w-3" /> Editar texto do parceiro
            </button>
          )}
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-4xl">
          <EditableText id="pages.partnerDetail.contacts" as="p" className="text-xs font-semibold tracking-widest text-black/40">
            {t.pages.partnerDetail.contacts}
          </EditableText>
          <EditableText id="pages.partnerDetail.info" as="h2" className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">
            {t.pages.partnerDetail.info}
          </EditableText>
          <div className="mt-8 space-y-6">
            <div>
              <EditableText id="pages.partnerDetail.email" as="p" className="text-xs font-semibold text-black/50">{t.pages.partnerDetail.email}</EditableText>
              <a href={`mailto:${contactEmail}`} onClick={(e) => { if (modoEdicao) { e.preventDefault(); abrirContactos(e.currentTarget as HTMLElement); } }} className={`mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 hover:ring-rose-600/50' : ''}`} data-editor-allow={modoEdicao ? 'true' : undefined}>{contactEmail}</a>
            </div>
            <div>
              <EditableText id="pages.partnerDetail.phone" as="p" className="text-xs font-semibold text-black/50">{t.pages.partnerDetail.phone}</EditableText>
              <a href={`tel:${contactPhone}`} onClick={(e) => { if (modoEdicao) { e.preventDefault(); abrirContactos(e.currentTarget as HTMLElement); } }} className={`mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 hover:ring-rose-600/50' : ''}`} data-editor-allow={modoEdicao ? 'true' : undefined}>{contactPhone}</a>
            </div>
            <div>
              <EditableText id="pages.partnerDetail.website" as="p" className="text-xs font-semibold text-black/50">{t.pages.partnerDetail.website}</EditableText>
              <a href={url} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (modoEdicao) { e.preventDefault(); abrirContactos(e.currentTarget as HTMLElement); } }} className={`mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black ${modoEdicao ? 'cursor-pointer rounded-sm ring-1 ring-dashed ring-black/10 hover:ring-rose-600/50' : ''}`} data-editor-allow={modoEdicao ? 'true' : undefined}>{url}</a>
            </div>
          </div>
          {modoEdicao && (
            <button
              type="button"
              data-editor-allow="true"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); abrirContactos(e.currentTarget as HTMLElement); }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"
            >
              <Pencil className="h-3 w-3" /> Editar contactos
            </button>
          )}
        </div>
      </section>
    </PageShell>
  );
}

export default function PartnerDetailClient({ partner, notFound, publicado, modoEmbutidoInicial }: { partner: Partner | null; notFound?: boolean; publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  if (notFound || !partner) return <NaoEncontrado />;
  return (
    <ContentProvider pagina="parceiros-detalhe" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PartnerDetailInner partner={partner} />
    </ContentProvider>
  );
}
