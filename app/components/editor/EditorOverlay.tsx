'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Upload, Trash2, RotateCcw, ImagePlus } from 'lucide-react';
import { etiquetaCampo } from './editor-labels';
import { dictionaries } from '../../lib/LanguageContext';
import type { CampoImagem, CampoTexto } from '../../lib/editor-types';
import type { Seleccao, TipoRegistoCms } from './ContentProvider';

function obterOriginalTexto(id: string, dicionario: unknown): string {
  const partes = id.split('.');
  let actual: unknown = dicionario;
  for (const p of partes) {
    if (!actual || typeof actual !== 'object') return '';
    actual = (actual as Record<string, unknown>)[p];
  }
  return typeof actual === 'string' ? actual : '';
}

function ImgPreview({ src, video }: { src: string; video?: boolean }) {
  const [erro, setErro] = useState(false);
  useEffect(() => { setErro(false); }, [src]);
  if (erro) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-amber-100 via-stone-100 to-rose-100 text-black/45">
        <ImagePlus className="h-7 w-7 text-black/25" />
        <span className="text-sm font-medium">{video ? 'Não foi possível carregar o vídeo.' : 'Não foi possível carregar a imagem.'}</span>
      </div>
    );
  }
  if (video) return <video src={src} className="h-full w-full object-cover" muted playsInline loop autoPlay onError={() => setErro(true)} />;
  return <img src={src} alt="Imagem actual" className="h-full w-full object-cover" onError={() => setErro(true)} />;
}

const AVISOS_CAMPOS: Record<string, string> = {
  'pages.services.ctaQuote': 'Este texto aparece em vários botões na página de serviços e também na página de contactos. Ao alterar, o texto muda em todos esses sítios.',
  'pages.services.ctaWhatsapp': 'Este texto aparece em vários botões na página de serviços e também na página de contactos. Ao alterar, o texto muda em todos esses sítios.',
};

export default function EditorOverlay({ seleccao, aoFechar, obterTexto, actualizarCampo, reporCampo, obterImagem, actualizarCampoImagem, obterImagemRegisto, actualizarImagemRegisto, reporImagemRegisto, obterCampoRegisto, actualizarCampoRegisto }: {
  seleccao: Seleccao;
  aoFechar: () => void;
  obterTexto: (id: string) => CampoTexto | undefined;
  actualizarCampo: (id: string, valor: CampoTexto) => void;
  reporCampo: (id: string) => void;
  obterImagem: (id: string) => CampoImagem | undefined;
  actualizarCampoImagem: (id: string, valor: CampoImagem) => void;
  obterImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => string | null | undefined;
  actualizarImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video', url: string | null) => void;
  reporImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => void;
  obterCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string) => string | undefined;
  actualizarCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string, valor: string) => void;
}) {
  if (seleccao.tipo === 'imagem') {
    return <EditorImagemModal seleccao={seleccao} aoFechar={aoFechar} obterImagem={obterImagem} actualizarCampoImagem={actualizarCampoImagem} reporCampo={reporCampo} />;
  }
  if (seleccao.tipo === 'imagem-registo') {
    return <EditorImagemRegistoModal seleccao={seleccao} aoFechar={aoFechar} obterImagemRegisto={obterImagemRegisto} actualizarImagemRegisto={actualizarImagemRegisto} reporImagemRegisto={reporImagemRegisto} obterCampoRegisto={obterCampoRegisto} actualizarCampoRegisto={actualizarCampoRegisto} />;
  }
  if (seleccao.tipo === 'registo-texto') {
    return <EditorTextoRegistoModal seleccao={seleccao} aoFechar={aoFechar} obterCampoRegisto={obterCampoRegisto} actualizarCampoRegisto={actualizarCampoRegisto} />;
  }
  return <EditorTextoModal seleccao={seleccao} aoFechar={aoFechar} obterTexto={obterTexto} actualizarCampo={actualizarCampo} reporCampo={reporCampo} />;
}

function EditorTextoModal({ seleccao, aoFechar, obterTexto, actualizarCampo, reporCampo }: {
  seleccao: Seleccao;
  aoFechar: () => void;
  obterTexto: (id: string) => CampoTexto | undefined;
  actualizarCampo: (id: string, valor: CampoTexto) => void;
  reporCampo: (id: string) => void;
}) {
  const dicionarioPt = dictionaries.pt;
  const dicionarioEn = dictionaries.en;
  const originalPtBase = useMemo(() => obterOriginalTexto(seleccao.id, dicionarioPt), [seleccao.id, dicionarioPt]);
  const originalEnBase = useMemo(() => obterOriginalTexto(seleccao.id, dicionarioEn), [seleccao.id, dicionarioEn]);
  const textoAtual = (seleccao as any).textoAtual as string | undefined;
  // originais vindos do dicionário; se a chave não existir no dicionário, usar o texto visível como fallback
  const semOriginalNoDicionario = !originalPtBase && !originalEnBase;
  const originalPt = originalPtBase || (semOriginalNoDicionario ? (textoAtual ?? '') : '');
  const originalEn = originalEnBase || (semOriginalNoDicionario ? (textoAtual ?? '') : '');
  const inicial = useMemo(() => obterTexto(seleccao.id), [seleccao.id, obterTexto]);
  const [pt, setPt] = useState(inicial?.pt ?? originalPt);
  const [en, setEn] = useState(inicial?.en ?? originalEn);
  const [tamanho, setTamanho] = useState<'P' | 'M' | 'G' | ''>((inicial?.tamanho as 'P'|'M'|'G') ?? '');
  const [peso, setPeso] = useState<'normal' | 'negrito' | ''>((inicial?.peso as 'normal'|'negrito') ?? '');
  const [italico, setItalico] = useState(inicial?.italico ?? false);
  const [cor, setCor] = useState<string>(inicial?.cor ?? '');
  const snapshotRef = useRef<CampoTexto | undefined>(inicial ? { ...inicial } : undefined);
  const caixaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') aoFechar(); }
    function onPointerDown(e: MouseEvent) {
      const alvo = e.target as Node | null;
      if (caixaRef.current && alvo && !caixaRef.current.contains(alvo)) aoFechar();
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onPointerDown);
    };
  }, [aoFechar]);

  if (!seleccao || (seleccao.tipo !== 'texto' && seleccao.tipo !== 'botao')) return null;

  const rect = seleccao.rect;
  const mobile = window.innerWidth < 640;
  const larguraModal = mobile ? window.innerWidth : 440;
  const margem = 12;
  const espacoDireita = window.innerWidth - (rect.left + rect.width);
  const espacoEsquerda = rect.left;
  const abrirDireita = espacoDireita >= (larguraModal + margem) || espacoDireita >= espacoEsquerda;
  const left = mobile ? 0 : (abrirDireita
    ? Math.min(window.innerWidth - larguraModal - margem, rect.left + rect.width + margem)
    : Math.max(margem, rect.left - larguraModal - margem));
  const maxH = mobile ? Math.floor(window.innerHeight * 0.78) : (window.innerHeight - margem * 2);
  const top = mobile ? undefined : Math.max(margem, Math.min(window.innerHeight - maxH - margem, rect.top - 20));

  function aplicar(parcial?: Partial<CampoTexto>) {
    if (!seleccao) return;
    const proximo = construir(parcial);
    if (parcial?.pt !== undefined) setPt(parcial.pt);
    if (parcial?.en !== undefined) setEn(parcial.en);
    actualizarCampo(seleccao.id, proximo);
  }

  function cancelar() {
    if (!seleccao) return;
    const snap = snapshotRef.current;
    if (snap) actualizarCampo(seleccao.id, snap);
    else reporCampo(seleccao.id);
    aoFechar();
  }

  function repor() {
    if (!seleccao) return;
    reporCampo(seleccao.id);
    setPt(originalPt);
    setEn(originalEn);
    setTamanho('');
    setPeso('');
    setItalico(false);
    setCor('');
  }

  function construir(parcial?: Partial<CampoTexto>): CampoTexto {
    const actual = seleccao ? (obterTexto(seleccao.id) ?? {}) : {};
    const proximo: CampoTexto = {
      ...actual,
      pt,
      en,
      ...(tamanho ? { tamanho } : {}),
      ...(peso ? { peso } : {}),
      italico,
      ...(cor ? { cor } : {}),
      ...parcial,
    };
    if (!proximo.cor) delete (proximo as any).cor;
    return proximo;
  }

  // live preview enquanto escreve
  function onChangePt(v: string) { setPt(v); if (seleccao) actualizarCampo(seleccao.id, construir({ pt: v })); }
  function onChangeEn(v: string) { setEn(v); if (seleccao) actualizarCampo(seleccao.id, construir({ en: v })); }
  function onTamanho(v: 'P'|'M'|'G') { setTamanho(v); if (seleccao) actualizarCampo(seleccao.id, construir({ tamanho: v })); }
  function onPeso(v: 'normal'|'negrito') { setPeso(v); if (seleccao) actualizarCampo(seleccao.id, construir({ peso: v })); }
  function onItalico() { const nv = !italico; setItalico(nv); if (seleccao) actualizarCampo(seleccao.id, construir({ italico: nv })); }

  return (
    <div ref={caixaRef} className={mobile ? 'fixed inset-x-0 bottom-0 z-[200]' : 'fixed z-[200]'} style={mobile ? { maxHeight: maxH } : { left, top, width: larguraModal, maxHeight: maxH }} role="dialog" aria-modal="true" aria-label="Editar texto">
      <div className={mobile ? 'flex max-h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-black/15 bg-white shadow-2xl' : 'flex flex-col overflow-hidden rounded-sm border border-black/15 bg-white shadow-2xl'} style={{ maxHeight: maxH }}>
        <div className="flex items-start justify-between gap-3 border-b border-black/10 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-black/35">Editar texto</p>
            <p className="mt-1 text-sm font-semibold text-black">{etiquetaCampo(seleccao.id)}</p>
          </div>
          <button type="button" data-editor-allow="true" onClick={aoFechar} className="cursor-pointer rounded-sm p-1 text-black/45 hover:bg-black/5 hover:text-black" aria-label="Fechar">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div onWheel={(e) => { e.currentTarget.scrollTop += e.deltaY; }} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ WebkitOverflowScrolling: 'touch' }}>
          {AVISOS_CAMPOS[seleccao.id] && (
            <p className="rounded-sm border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
              {AVISOS_CAMPOS[seleccao.id]}
            </p>
          )}
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Português (PT)</span>
            <textarea data-editor-allow="true" value={pt} onChange={(e) => onChangePt(e.target.value)} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2 text-sm outline-none focus:border-rose-600" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Inglês (EN)</span>
            <textarea data-editor-allow="true" value={en} onChange={(e) => onChangeEn(e.target.value)} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2 text-sm outline-none focus:border-rose-600" />
          </label>

          <div>
            <p className="text-xs font-semibold text-black/55">Tamanho</p>
            <div className="mt-1 flex gap-1">
              {(['P','M','G'] as const).map((v) => (
                <button key={v} type="button" data-editor-allow="true" onClick={() => onTamanho(v)} className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold ${tamanho===v ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>{v}</button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <div>
              <p className="text-xs font-semibold text-black/55">Peso</p>
              <div className="mt-1 flex gap-1">
                <button type="button" data-editor-allow="true" onClick={() => onPeso('normal')} className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold ${peso==='normal' ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>Normal</button>
                <button type="button" data-editor-allow="true" onClick={() => onPeso('negrito')} className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold ${peso==='negrito' ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>Negrito</button>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-black/55">Itálico</p>
              <button type="button" data-editor-allow="true" onClick={onItalico} className={`mt-1 cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold ${italico ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>{italico ? 'Ligado' : 'Desligado'}</button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-black/55">Cor</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {['#111111','#FFFFFF','#E11D48','#D97706','#2563EB','#16A34A'].map((c) => (
                <button key={c} type="button" data-editor-allow="true" onClick={() => { setCor(c); aplicar({ cor: c }); }} className={`h-7 w-7 rounded-full border ${cor===c ? 'border-black ring-2 ring-black/20' : 'border-black/15'}`} style={{ backgroundColor: c }} aria-label={`Cor ${c}`} title={c} />
              ))}
              <input type="color" data-editor-allow="true" value={cor || '#111111'} onChange={(e) => { const v = e.target.value.toUpperCase(); setCor(v); aplicar({ cor: v }); }} className="h-7 w-9 cursor-pointer rounded border border-black/15 bg-white p-0.5" aria-label="Cor personalizada" />
              {cor && <button type="button" data-editor-allow="true" onClick={() => { setCor(''); if (seleccao) { const actual = obterTexto(seleccao.id) ?? {}; const prox: any = { ...actual, pt, en, ...(tamanho?{tamanho}:{}), ...(peso?{peso}:{}), italico }; delete prox.cor; actualizarCampo(seleccao.id, prox); } }} className="cursor-pointer text-xs text-black/50 hover:text-black">Repor cor</button>}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-black/10 bg-white px-4 py-3">
          <button type="button" data-editor-allow="true" onClick={repor} className="cursor-pointer text-xs font-semibold text-black/50 hover:text-black">Repor original</button>
          <div className="flex gap-2">
            <button type="button" data-editor-allow="true" onClick={cancelar} className="cursor-pointer rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5">Cancelar</button>
            <button type="button" data-editor-allow="true" onClick={() => { aplicar(); if (window.parent !== window) window.parent.postMessage({ tipo: 'EDITOR_PEDIR_GUARDAR' }, window.location.origin); aoFechar(); }} className="cursor-pointer rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}


function EditorTextoRegistoModal({ seleccao, aoFechar, obterCampoRegisto, actualizarCampoRegisto }: {
  seleccao: Extract<Seleccao, { tipo: 'registo-texto' }>;
  aoFechar: () => void;
  obterCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string) => string | undefined;
  actualizarCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string, valor: string) => void;
}) {
  const { tipo, id: idRegisto, rotulo } = seleccao.registo;
  const caixaRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') aoFechar(); }
    function onPointerDown(e: MouseEvent) {
      const alvo = e.target as Node | null;
      if (caixaRef.current && alvo && !caixaRef.current.contains(alvo)) aoFechar();
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onPointerDown);
    };
  }, [aoFechar]);

  const rect = seleccao.rect;
  const mobile = window.innerWidth < 640;
  const larguraModal = mobile ? window.innerWidth : 440;
  const margem = 12;
  const espacoDireita = window.innerWidth - (rect.left + rect.width);
  const espacoEsquerda = rect.left;
  const abrirDireita = espacoDireita >= (larguraModal + margem) || espacoDireita >= espacoEsquerda;
  const left = mobile ? 0 : (abrirDireita ? Math.min(window.innerWidth - larguraModal - margem, rect.left + rect.width + margem) : Math.max(margem, rect.left - larguraModal - margem));
  const maxH = mobile ? Math.floor(window.innerHeight * 0.78) : (window.innerHeight - margem * 2);
  const top = mobile ? undefined : Math.max(margem, Math.min(window.innerHeight - maxH - margem, rect.top - 20));

  const labelsCamposRegisto: Record<string, string> = {
    needTitle: 'Título (PT)',
    needTitleEn: 'Título (EN)',
    needCategory: 'Categoria (PT)',
    needCategoryEn: 'Categoria (EN)',
    titulo: 'Título (PT)',
    tituloEn: 'Título (EN)',
    descricao: 'Descrição (PT)',
    descricaoEn: 'Descrição (EN)',
    categoria: 'Categoria (PT)',
    categoriaEn: 'Categoria (EN)',
    nome: 'Nome',
    resumo: 'Resumo (PT)',
    resumoEn: 'Resumo (EN)',
    corpo: 'Corpo (PT, parágrafos separados por linha em branco)',
    corpoEn: 'Corpo (EN, parágrafos separados por linha em branco)',
    data: 'Data (PT)',
    dataEn: 'Data (EN)',
    url: 'Site',
    contactEmail: 'Email',
    contactPhone: 'Telefone',
    cliente: 'Cliente',
    objectivo: 'Objectivo (PT)',
    objectivoEn: 'Objectivo (EN)',
    solucao: 'Solução (PT, parágrafos separados por linha em branco)',
    solucaoEn: 'Solução (EN, parágrafos separados por linha em branco)',
  };

  const camposTexto = seleccao.registo.textos
    ? Object.keys(seleccao.registo.textos).map((campo) => ({ campo, label: labelsCamposRegisto[campo] ?? campo }))
    : tipo === 'servicos'
    ? [{ campo: 'needTitle', label: 'Título (PT)' }, { campo: 'needTitleEn', label: 'Título (EN)' }, { campo: 'needCategory', label: 'Categoria (PT)' }, { campo: 'needCategoryEn', label: 'Categoria (EN)' }]
    : tipo === 'projetos'
    ? [{ campo: 'titulo', label: 'Título (PT)' }, { campo: 'tituloEn', label: 'Título (EN)' }, { campo: 'categoria', label: 'Categoria (PT)' }, { campo: 'categoriaEn', label: 'Categoria (EN)' }]
    : tipo === 'parceiros'
    ? [{ campo: 'nome', label: 'Nome' }, { campo: 'descricao', label: 'Descrição (PT)' }, { campo: 'descricaoEn', label: 'Descrição (EN)' }]
    : tipo === 'artigos'
    ? [{ campo: 'titulo', label: 'Título (PT)' }, { campo: 'tituloEn', label: 'Título (EN)' }, { campo: 'resumo', label: 'Resumo (PT)' }, { campo: 'resumoEn', label: 'Resumo (EN)' }, { campo: 'categoria', label: 'Categoria (PT)' }, { campo: 'categoriaEn', label: 'Categoria (EN)' }, { campo: 'data', label: 'Data (PT)' }, { campo: 'dataEn', label: 'Data (EN)' }, { campo: 'corpo', label: 'Corpo (PT, parágrafos separados por linha em branco)' }, { campo: 'corpoEn', label: 'Corpo (EN, parágrafos separados por linha em branco)' }]
    : [];

  return (
    <div ref={caixaRef} className={mobile ? 'fixed inset-x-0 bottom-0 z-[200]' : 'fixed z-[200]'} style={mobile ? { maxHeight: maxH } : { left, top, width: larguraModal, maxHeight: maxH }} role="dialog" aria-modal="true" aria-label="Editar texto">
      <div className={mobile ? 'flex max-h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-black/15 bg-white shadow-2xl' : 'flex flex-col overflow-hidden rounded-sm border border-black/15 bg-white shadow-2xl'} style={{ maxHeight: maxH }}>
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-black/45">Editar texto</p>
            <p className="mt-0.5 text-sm font-semibold text-black">{rotulo}</p>
          </div>
          <button type="button" data-editor-allow="true" onClick={aoFechar} className="cursor-pointer rounded-sm p-1 text-black/45 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
        </div>

        <div ref={scrollRef} onWheel={(e) => { const el = scrollRef.current; if (!el) return; el.scrollTop += e.deltaY; }} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ WebkitOverflowScrolling: 'touch' }}>
          {camposTexto.map(({ campo: c, label }) => {
            const atual = obterCampoRegisto(tipo, idRegisto, c) ?? (seleccao.registo.textos?.[c] ?? '');
            const multiline = c.includes('resumo') || c.includes('descricao') || c.startsWith('corpo') || c.startsWith('solucao') || c.startsWith('objectivo');
            return (
              <label key={c} className="block">
                <span className="text-xs font-semibold text-black/55">{label}</span>
                {multiline ? (
                  <textarea
                    data-editor-allow="true"
                    value={atual}
                    onChange={(e) => actualizarCampoRegisto(tipo, idRegisto, c, e.target.value)}
                    rows={c.startsWith('corpo') || c.startsWith('solucao') ? 10 : (c.startsWith('objectivo') || c.includes('descricao') || c.includes('resumo')) ? 6 : 3}
                    className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2 text-sm leading-relaxed text-black outline-none focus:border-rose-400"
                  />
                ) : (
                  <input
                    type="text"
                    data-editor-allow="true"
                    value={atual}
                    onChange={(e) => actualizarCampoRegisto(tipo, idRegisto, c, e.target.value)}
                    className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2 text-sm text-black outline-none focus:border-rose-400"
                  />
                )}
              </label>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-black/10 bg-white px-4 py-3">
          <span className="text-xs text-black/45">As alterações são guardadas no rascunho.</span>
          <button type="button" data-editor-allow="true" onClick={() => { if (window.parent !== window) window.parent.postMessage({ tipo: 'EDITOR_PEDIR_GUARDAR' }, window.location.origin); aoFechar(); }} className="cursor-pointer rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Guardar</button>
        </div>
      </div>
    </div>
  );
}

function EditorImagemRegistoModal({ seleccao, aoFechar, obterImagemRegisto, actualizarImagemRegisto, reporImagemRegisto, obterCampoRegisto, actualizarCampoRegisto }: {
  seleccao: Extract<Seleccao, { tipo: 'imagem-registo' }>;
  aoFechar: () => void;
  obterImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => string | null | undefined;
  actualizarImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video', url: string | null) => void;
  reporImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => void;
  obterCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string) => string | undefined;
  actualizarCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string, valor: string) => void;
}) {
  const { tipo, id: idRegisto, campo, rotulo, indiceGaleria, galeriaOriginal } = seleccao.registo;
  const eGaleria = campo === 'galeria' && typeof indiceGaleria === 'number';
  const galeriaActual = (): Array<{ src: string; legenda?: string; legendaEn?: string }> => {
    const normalizar = (arr: unknown[]) => arr.map((x) => {
      if (typeof x === 'string') return x.trim() ? { src: x.trim() } : null;
      if (x && typeof x === 'object') { const o = x as any; const src = typeof o.src === 'string' ? o.src : (typeof o.url === 'string' ? o.url : ''); if (!src.trim()) return null; return { src: src.trim(), legenda: typeof o.legenda === 'string' ? o.legenda : undefined, legendaEn: typeof o.legendaEn === 'string' ? o.legendaEn : undefined }; }
      return null;
    }).filter((x): x is { src: string; legenda?: string; legendaEn?: string } => !!x);
    const raw = obterCampoRegisto(tipo, idRegisto, 'galeria');
    if (typeof raw === 'string') { try { const arr = JSON.parse(raw); if (Array.isArray(arr)) return normalizar(arr); } catch {} }
    return normalizar(Array.isArray(galeriaOriginal) ? galeriaOriginal : []);
  };
  const actualItem = eGaleria ? (galeriaActual()[indiceGaleria!] ?? null) : null;
  const actual = eGaleria ? (actualItem?.src ?? seleccao.srcAtual ?? null) : obterImagemRegisto(tipo, idRegisto, campo as 'imagem' | 'logo' | 'video');
  const [url, setUrl] = useState<string | null | undefined>(actual);
  const [erro, setErro] = useState<string | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const caixaRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const eVideo = campo === 'video';

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') aoFechar(); }
    function onPointerDown(e: MouseEvent) {
      const alvo = e.target as Node | null;
      if (caixaRef.current && alvo && !caixaRef.current.contains(alvo)) aoFechar();
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onPointerDown);
    };
  }, [aoFechar]);

  async function enviar(ficheiro: File) {
    setErro(null);
    setProgresso(0);
    try {
      const form = new FormData();
      form.append('ficheiro', ficheiro);
      const xhr = new XMLHttpRequest();
      const promessa = new Promise<{ url: string; publicId?: string }>((resolve, reject) => {
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgresso(e.loaded >= e.total ? 92 : Math.min(Math.round((e.loaded / e.total) * 90), 90)); };
        xhr.upload.onload = () => setProgresso(95);
        xhr.onload = () => {
          try {
            const json = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && json?.dados?.url) resolve({ url: json.dados.url as string, publicId: json?.dados?.publicId as string | undefined });
            else reject(new Error(json?.mensagem || json?.message || (eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.')));
          } catch { reject(new Error(eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.')); }
        };
        xhr.onerror = () => reject(new Error(eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.'));
        xhr.open('POST', eVideo ? '/api/v1/conteudos/videos' : '/api/v1/conteudos/imagens');
        xhr.withCredentials = true;
        xhr.send(form);
      });
      const res = await promessa;
      setUrl(res.url);
      if (eGaleria) {
        const arr = galeriaActual();
        while (arr.length <= indiceGaleria!) arr.push({ src: '' });
        const anterior = arr[indiceGaleria!] ?? { src: '' };
        arr[indiceGaleria!] = { ...anterior, src: res.url };
        actualizarCampoRegisto(tipo, idRegisto, 'galeria', JSON.stringify(arr.filter((x) => x.src)));
      } else {
        actualizarImagemRegisto(tipo, idRegisto, campo as 'imagem' | 'logo' | 'video', res.url);
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : (eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.'));
    } finally {
      setProgresso(null);
    }
  }

  function apagar() {
    setUrl(null);
    if (eGaleria) {
      const arr = galeriaActual().filter((_, i) => i !== indiceGaleria);
      actualizarCampoRegisto(tipo, idRegisto, 'galeria', JSON.stringify(arr));
    } else {
      actualizarImagemRegisto(tipo, idRegisto, campo as 'imagem' | 'logo' | 'video', null);
    }
  }
  function repor() {
    if (eGaleria) {
      // repor para valor original não é rastreado campo-a-campo aqui; limpar patch
      setUrl(seleccao.srcAtual ?? undefined);
      setErro(null);
    } else {
      reporImagemRegisto(tipo, idRegisto, campo as 'imagem' | 'logo' | 'video');
      setUrl(undefined);
      setErro(null);
    }
  }

  const rect = seleccao.rect;
  const mobile = window.innerWidth < 640;
  const larguraModal = mobile ? window.innerWidth : 460;
  const margem = 12;
  const espacoDireita = window.innerWidth - (rect.left + rect.width);
  const espacoEsquerda = rect.left;
  const abrirDireita = espacoDireita >= (larguraModal + margem) || espacoDireita >= espacoEsquerda;
  const left = mobile ? 0 : (abrirDireita ? Math.min(window.innerWidth - larguraModal - margem, rect.left + rect.width + margem) : Math.max(margem, rect.left - larguraModal - margem));
  const maxH = mobile ? Math.floor(window.innerHeight * 0.78) : (window.innerHeight - margem * 2);
  const top = mobile ? undefined : Math.max(margem, Math.min(window.innerHeight - maxH - margem, rect.top - 20));

  const preview = url === null ? null : (url || seleccao.srcAtual || null);

  return (
    <div ref={caixaRef} className={mobile ? 'fixed inset-x-0 bottom-0 z-[200]' : 'fixed z-[200]'} style={mobile ? { maxHeight: maxH } : { left, top, width: larguraModal, maxHeight: maxH }} role="dialog" aria-modal="true" aria-label={eVideo ? 'Editar vídeo' : 'Editar imagem'}>
      <div className={mobile ? 'flex max-h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-black/15 bg-white shadow-2xl' : 'flex flex-col overflow-hidden rounded-sm border border-black/15 bg-white shadow-2xl'} style={{ maxHeight: maxH }}>
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-black/45">{eVideo ? 'Editar vídeo' : 'Editar imagem'}</p>
            <p className="mt-0.5 text-sm font-semibold text-black">{rotulo}</p>
          </div>
          <button type="button" data-editor-allow="true" onClick={aoFechar} className="cursor-pointer rounded-sm p-1 text-black/45 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
        </div>

        <div onWheel={(e) => { e.currentTarget.scrollTop += e.deltaY; }} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ WebkitOverflowScrolling: 'touch' }}>
          {eVideo && (
            <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs text-black/60">Este vídeo será usado apenas neste parceiro. Se não definir, é usado o vídeo geral.</p>
          )}
          <button type="button" data-editor-allow="true" onClick={() => inputRef.current?.click()} className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-sm border border-black/10 bg-stone-100 text-left" title={eVideo ? 'Clicar para escolher vídeo' : 'Clicar para escolher imagem'}>
            {preview ? (
              <ImgPreview src={preview} video={eVideo} />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-black/35">
                <ImagePlus className="h-8 w-8" />
                <span className="text-xs font-medium">{url === null ? (eVideo ? 'Vídeo removido. Clica para escolher outro.' : 'Imagem removida. Clica para escolher outra.') : (eVideo ? 'Sem vídeo. Clica para escolher.' : 'Sem imagem. Clica para escolher.')}</span>
              </div>
            )}
            {progresso !== null && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/45 px-6">
                <div className="w-full max-w-[220px]">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${progresso}%` }} /></div>
                  <p className="mt-2 text-center text-xs font-semibold text-white">{progresso >= 92 ? 'A processar no servidor...' : `A enviar... ${progresso}%`}</p>
                </div>
              </div>
            )}
          </button>
          <input ref={inputRef} type="file" accept={eVideo ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp,image/avif'} className="hidden" data-editor-allow="true" onChange={(e) => { const f = e.target.files?.[0]; if (f) void enviar(f); e.currentTarget.value = ''; }} />

          <div className="flex flex-wrap gap-2">
            <button type="button" data-editor-allow="true" onClick={() => inputRef.current?.click()} className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-black/15 px-3 py-2 text-xs font-semibold text-black/75 hover:bg-black/5">
              <Upload className="h-3.5 w-3.5" />
              {progresso !== null ? (progresso >= 92 ? 'A processar no servidor...' : `A enviar ${progresso}%`) : (eVideo ? 'Carregar vídeo' : 'Carregar imagem')}
            </button>
            <button type="button" data-editor-allow="true" onClick={apagar} className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50">
              <Trash2 className="h-3.5 w-3.5" /> Apagar
            </button>
          </div>

          {erro && <p className="text-xs text-rose-700">{erro}</p>}
          <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs text-black/60">{eVideo ? 'Este vídeo também será actualizado quando publicar.' : 'Esta imagem também será actualizada na zona de Conteúdos quando publicar.'}</p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-black/10 bg-white px-4 py-3">
          <button type="button" data-editor-allow="true" onClick={repor} className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-black/50 hover:text-black"><RotateCcw className="h-3.5 w-3.5" /> Repor original</button>
          <button type="button" data-editor-allow="true" onClick={() => { if (window.parent !== window) window.parent.postMessage({ tipo: 'EDITOR_PEDIR_GUARDAR' }, window.location.origin); aoFechar(); }} className="cursor-pointer rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Guardar</button>
        </div>
      </div>
    </div>
  );
}

function EditorImagemModal({ seleccao, aoFechar, obterImagem, actualizarCampoImagem, reporCampo }: {
  seleccao: Seleccao;
  aoFechar: () => void;
  obterImagem: (id: string) => CampoImagem | undefined;
  actualizarCampoImagem: (id: string, valor: CampoImagem) => void;
  reporCampo: (id: string) => void;
}) {
  const inicial = obterImagem(seleccao.id);
  const [url, setUrl] = useState<string | null | undefined>(inicial?.url);
  const [publicId, setPublicId] = useState<string | undefined>(inicial?.publicId);
  const [altura, setAltura] = useState<'P' | 'M' | 'G' | ''>((inicial?.altura as any) ?? '');
  const [largura, setLargura] = useState<'P' | 'M' | 'G' | ''>((inicial?.largura as any) ?? '');
  const [semVideo, setSemVideo] = useState<boolean>(inicial?.semVideo ?? false);
  const [erro, setErro] = useState<string | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const caixaRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const eVideo = seleccao.id === 'home.hero.video' || seleccao.id === 'pages.services.heroVideo' || seleccao.id === 'pages.about.statementVideo1' || seleccao.id === 'pages.partners.heroVideo' || seleccao.id === 'pages.partnerDetail.heroVideo';
  const eHero = seleccao.id === 'home.hero.image' || seleccao.id === 'pages.services.heroImage' || seleccao.id === 'pages.about.statementImage1' || seleccao.id === 'pages.partners.heroImage';

  async function apagarImagemCloudinary(id?: string) {
    if (!id) return;
    try {
      await fetch(eVideo ? '/api/v1/conteudos/videos' : '/api/v1/conteudos/imagens', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicId: id }),
      });
    } catch {
      // melhor esforço: não bloquear a edição se a remoção falhar
    }
  }



  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') aoFechar(); }
    function onPointerDown(e: MouseEvent) {
      const alvo = e.target as Node | null;
      if (caixaRef.current && alvo && !caixaRef.current.contains(alvo)) aoFechar();
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onPointerDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('click', onPointerDown); };
  }, [aoFechar]);

  function aplicar(proximo: CampoImagem) {
    actualizarCampoImagem(seleccao.id, proximo);
  }

  function onAltura(v: 'P'|'M'|'G') {
    setAltura(v);
    const base = obterImagem(seleccao.id) ?? {};
    const prox: CampoImagem = { ...base, ...(url !== undefined ? { url } : {}), ...(publicId ? { publicId } : {}), altura: v, ...(largura ? { largura } : {}) };
    if (eHero) prox.semVideo = semVideo || url !== undefined;
    aplicar(prox);
  }
  function onLargura(v: 'P'|'M'|'G') {
    setLargura(v);
    const base = obterImagem(seleccao.id) ?? {};
    const prox: CampoImagem = { ...base, ...(url !== undefined ? { url } : {}), ...(publicId ? { publicId } : {}), ...(altura ? { altura } : {}), largura: v };
    if (eHero) prox.semVideo = semVideo || url !== undefined; else if (semVideo) prox.semVideo = true;
    aplicar(prox);
  }

  function apagar() {
    const actual = obterImagem(seleccao.id);
    void apagarImagemCloudinary(actual?.publicId ?? publicId);
    setUrl(null);
    setPublicId(undefined);
    const prox: CampoImagem = { ...(obterImagem(seleccao.id) ?? {}), url: null, publicId: undefined, ...(altura ? { altura } : {}), ...(largura ? { largura } : {}), semVideo: eHero ? true : semVideo };
    setSemVideo(eHero ? true : semVideo);
    aplicar(prox);
  }

  function repor() {
    const actual = obterImagem(seleccao.id);
    void apagarImagemCloudinary(actual?.publicId ?? publicId);
    reporCampo(seleccao.id);
    setUrl(undefined);
    setPublicId(undefined);
    setAltura('');
    setLargura('');
    setSemVideo(false);
    setErro(null);
  }

  async function enviarFicheiro(file: File) {
    setErro(null);
    if (eVideo) {
      const tipos = ['video/mp4', 'video/webm'];
      if (!tipos.includes(file.type)) { setErro('Formato não suportado. Use MP4 ou WebM.'); return; }
      if (file.size > 20 * 1024 * 1024) { setErro('O vídeo deve ter no máximo 20 MB.'); return; }
      const duracao = await new Promise<number>((resolve, reject) => {
        const v = document.createElement('video');
        v.preload = 'metadata';
        v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(v.duration || 0); };
        v.onerror = () => { URL.revokeObjectURL(v.src); reject(new Error('Não foi possível ler o vídeo.')); };
        v.src = URL.createObjectURL(file);
      }).catch((e) => { setErro(e instanceof Error ? e.message : 'Não foi possível ler o vídeo.'); return null; });
      if (duracao === null) return;
      if (duracao > 20.5) { setErro('O vídeo deve ter no máximo 20 segundos.'); return; }
    } else {
      const tipos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
      if (!tipos.includes(file.type)) { setErro('Formato não suportado. Use JPG, PNG, WebP, GIF ou AVIF.'); return; }
      if (file.size > 5 * 1024 * 1024) { setErro('A imagem deve ter no máximo 5 MB.'); return; }
    }

    setProgresso(0);
    try {
      const form = new FormData();
      form.set('ficheiro', file);
      const xhr = new XMLHttpRequest();
      const promessa = new Promise<{ url: string; publicId?: string; duracao?: number }>((resolve, reject) => {
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgresso(e.loaded >= e.total ? 92 : Math.min(Math.round((e.loaded / e.total) * 90), 90)); };
        xhr.upload.onload = () => setProgresso(95);
        xhr.onload = () => {
          try {
            const json = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && json?.dados?.url) resolve({ url: json.dados.url as string, publicId: json?.dados?.publicId as string | undefined, duracao: json?.dados?.duracao as number | undefined });
            else reject(new Error(json?.mensagem || json?.message || (eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.')));
          } catch { reject(new Error(eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.')); }
        };
        xhr.onerror = () => reject(new Error(eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.'));
        xhr.open('POST', eVideo ? '/api/v1/conteudos/videos' : '/api/v1/conteudos/imagens');
        xhr.withCredentials = true;
        xhr.send(form);
      });
      const res = await promessa;
      const anterior = obterImagem(seleccao.id);
      void apagarImagemCloudinary(anterior?.publicId ?? publicId);
      setUrl(res.url);
      setPublicId(res.publicId);
      const prox: CampoImagem = {
        ...(obterImagem(seleccao.id) ?? {}),
        url: res.url,
        publicId: res.publicId,
        ...(typeof res.duracao === 'number' ? { duracao: res.duracao } : {}),
        resourceType: eVideo ? 'video' : 'image',
        ...(altura ? { altura } : {}),
        ...(largura ? { largura } : {}),
        ...(eHero ? { semVideo: true } : { semVideo }),
      };
      if (eHero) setSemVideo(true);
      aplicar(prox);
    } catch (e) {
      setErro(e instanceof Error ? e.message : (eVideo ? 'Não foi possível enviar o vídeo.' : 'Não foi possível enviar a imagem.'));
    } finally {
      setProgresso(null);
    }
  }

  const rect = seleccao.rect;
  const mobile = window.innerWidth < 640;
  const larguraModal = mobile ? window.innerWidth : 460;
  const margem = 12;
  const espacoDireita = window.innerWidth - (rect.left + rect.width);
  const espacoEsquerda = rect.left;
  const abrirDireita = espacoDireita >= (larguraModal + margem) || espacoDireita >= espacoEsquerda;
  const left = mobile ? 0 : (abrirDireita ? Math.min(window.innerWidth - larguraModal - margem, rect.left + rect.width + margem) : Math.max(margem, rect.left - larguraModal - margem));
  const maxH = mobile ? Math.floor(window.innerHeight * 0.78) : (window.innerHeight - margem * 2);
  const top = mobile ? undefined : Math.max(margem, Math.min(window.innerHeight - maxH - margem, rect.top - 20));

  const srcAtualSeleccao = (seleccao as { srcAtual?: string | null }).srcAtual;
  const preview = url === null ? null : (url || srcAtualSeleccao || null);

  return (
    <div ref={caixaRef} className={mobile ? 'fixed inset-x-0 bottom-0 z-[200]' : 'fixed z-[200]'} style={mobile ? { maxHeight: maxH } : { left, top, width: larguraModal, maxHeight: maxH }} role="dialog" aria-modal="true" aria-label={eVideo ? 'Editar vídeo' : 'Editar imagem'}>
      <div className={mobile ? 'flex max-h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-black/15 bg-white shadow-2xl' : 'flex flex-col overflow-hidden rounded-sm border border-black/15 bg-white shadow-2xl'} style={{ maxHeight: maxH }}>
        <div className="flex items-start justify-between gap-3 border-b border-black/10 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-black/35">{eVideo ? 'Editar vídeo' : 'Editar imagem'}</p>
            <p className="mt-1 text-sm font-semibold text-black">{etiquetaCampo(seleccao.id)}</p>
          </div>
          <button type="button" data-editor-allow="true" onClick={aoFechar} className="cursor-pointer rounded-sm p-1 text-black/45 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
        </div>

        <div onWheel={(e) => { e.currentTarget.scrollTop += e.deltaY; }} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ WebkitOverflowScrolling: 'touch' }}>
          {seleccao.id === 'pages.partnerDetail.heroVideo' && (
            <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs text-black/60">Este vídeo é comum a todos os parceiros.</p>
          )}
          <button type="button" data-editor-allow="true" onClick={() => inputRef.current?.click()} className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-sm border border-black/10 bg-stone-100 text-left" title={eVideo ? 'Clicar para escolher vídeo' : 'Clicar para escolher imagem'}>
            {preview ? (
              <ImgPreview src={preview} video={eVideo} />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-amber-100 via-stone-100 to-rose-100 text-black/45">
                <ImagePlus className="h-7 w-7 text-black/25" />
                <span className="text-sm font-medium">{url === null ? (eVideo ? 'Vídeo removido. Clica para escolher outro.' : 'Imagem removida. Clica para escolher outra.') : (eVideo ? 'Sem vídeo. Clica para escolher.' : 'Sem imagem. Clica para escolher.')}</span>
              </div>
            )}
            {progresso !== null && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/45 px-6">
                <div className="w-full max-w-[220px]">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${progresso}%` }} /></div>
                  <p className="mt-2 text-center text-xs font-semibold text-white">{progresso >= 92 ? 'A processar no servidor...' : `A enviar... ${progresso}%`}</p>
                </div>
              </div>
            )}
          </button>
          <input ref={inputRef} type="file" accept={eVideo ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/gif,image/avif'} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void enviarFicheiro(f); e.target.value = ''; }} />

          {eHero && (
            <div className="space-y-2 rounded-sm bg-amber-50 px-3 py-2">
              <p className="text-xs text-black/60">No hero, o vídeo cobre a imagem. Se trocar ou apagar a imagem, o vídeo é desligado.</p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-black/65">Vídeo de fundo</span>
                <button
                  type="button"
                  data-editor-allow="true"
                  onClick={() => {
                    const imagemAlterada = url !== undefined;
                    if (imagemAlterada) return;
                    const nv = !semVideo;
                    setSemVideo(nv);
                    aplicar({ ...(obterImagem(seleccao.id) ?? {}), ...(url !== undefined ? { url } : {}), ...(altura ? { altura } : {}), ...(largura ? { largura } : {}), semVideo: nv });
                  }}
                  className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${semVideo ? 'bg-black/5 text-black/65 hover:bg-black/10' : 'bg-black text-white'} ${url !== undefined ? 'opacity-50 cursor-not-allowed' : ''}`}
                  aria-pressed={!semVideo}
                >
                  {semVideo ? 'Desligado' : 'Ligado'}
                </button>
              </div>
              {url !== undefined && <p className="text-[11px] text-black/45">Para voltar a ligar o vídeo, use "Repor original".</p>}
            </div>
          )}

          {erro && <p className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{erro}</p>}
          {eVideo && <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs text-black/60">Vídeo de fundo: MP4 ou WebM, até 20 MB.</p>}

          <div className="flex flex-wrap gap-2">
            <button type="button" data-editor-allow="true" onClick={() => inputRef.current?.click()} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-3 py-2 text-xs font-semibold text-black/75 hover:bg-black/5">
              <Upload className="h-3.5 w-3.5" /> {eVideo ? 'Trocar vídeo' : 'Trocar imagem'}
            </button>
            <button type="button" data-editor-allow="true" onClick={apagar} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-3 py-2 text-xs font-semibold text-black/75 hover:bg-black/5"><Trash2 className="h-3.5 w-3.5" /> {eVideo ? 'Apagar vídeo' : 'Apagar imagem'}</button>
          </div>

          <div>
            <p className="text-xs font-semibold text-black/55">Altura</p>
            <div className="mt-1 flex gap-1">
              {(['P','M','G'] as const).map((v) => (
                <button key={v} type="button" data-editor-allow="true" onClick={() => onAltura(v)} className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${altura===v ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>{v}</button>
              ))}
            </div>
          </div>

          {!eHero && (
            <div>
              <p className="text-xs font-semibold text-black/55">Largura</p>
              <div className="mt-1 flex gap-1">
                {(['P','M','G'] as const).map((v) => (
                  <button key={v} type="button" data-editor-allow="true" onClick={() => onLargura(v)} className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${largura===v ? 'bg-black text-white' : 'bg-black/5 text-black/65 hover:bg-black/10'}`}>{v}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-black/10 bg-white px-4 py-3">
          <button type="button" data-editor-allow="true" onClick={repor} className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-black/50 hover:text-black"><RotateCcw className="h-3.5 w-3.5" /> Repor original</button>
          <button type="button" data-editor-allow="true" onClick={() => { if (window.parent !== window) window.parent.postMessage({ tipo: 'EDITOR_PEDIR_GUARDAR' }, window.location.origin); aoFechar(); }} className="cursor-pointer rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Guardar</button>
        </div>
      </div>
    </div>
  );
}
