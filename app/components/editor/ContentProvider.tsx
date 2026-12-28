'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CampoImagem, CampoTexto, EditorRascunho } from '../../lib/editor-types';
import EditorOverlay from './EditorOverlay';

type MsgDoPainel =
  | { tipo: 'EDITOR_INIT'; pagina: string; rascunho: EditorRascunho | null; versao: number }
  | { tipo: 'EDITOR_ATUALIZAR_RASCUNHO'; rascunho: EditorRascunho | null; versao: number }
  | { tipo: 'EDITOR_PEDIR_ESTADO' };

export type MsgDoSite =
  | { tipo: 'EDITOR_PRONTO'; pagina: string }
  | { tipo: 'EDITOR_SELECCIONAR'; id: string; tipoCampo: 'texto' | 'imagem' | 'botao'; rect: { top: number; left: number; width: number; height: number; viewportWidth: number; viewportHeight: number } }
  | { tipo: 'EDITOR_RASCUNHO_ALTERADO'; rascunho: EditorRascunho; temAlteracoes: boolean }
  | { tipo: 'EDITOR_ESTADO'; temAlteracoes: boolean };

export type TipoRegistoCms = 'servicos' | 'projetos' | 'artigos' | 'parceiros';

export type Seleccao =
  | { id: string; tipo: 'texto' | 'imagem' | 'botao'; rect: DOMRect; srcAtual?: string | null; textoAtual?: string }
  | { id: string; tipo: 'imagem-registo'; rect: DOMRect; srcAtual?: string | null; registo: { tipo: TipoRegistoCms; id: string; campo: 'imagem' | 'logo' | 'video' | 'galeria'; rotulo: string; indiceGaleria?: number; galeriaOriginal?: Array<string | { src: string; legenda?: string; legendaEn?: string }> } }
  | { id: string; tipo: 'registo-texto'; rect: DOMRect; registo: { tipo: TipoRegistoCms; id: string; rotulo: string; textos?: Record<string, string> } };

type EditorContextValue = {
  modoEdicao: boolean;
  modoEmbutido: boolean;
  pagina: string;
  publicado: EditorRascunho | null;
  rascunho: EditorRascunho | null;
  versao: number;
  idiomaPainel: 'pt' | 'en';
  setIdiomaPainel: (v: 'pt' | 'en') => void;
  seleccionar: (id: string, tipo: 'texto' | 'imagem' | 'botao', el: HTMLElement, srcAtual?: string | null, textoAtual?: string) => void;
  seleccionarImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video' | 'galeria', rotulo: string, el: HTMLElement, srcAtual?: string | null, indiceGaleria?: number, galeriaOriginal?: Array<string | { src: string; legenda?: string; legendaEn?: string }>) => void;
  seleccionarTextoRegisto: (tipo: TipoRegistoCms, idRegisto: string, rotulo: string, el: HTMLElement, textos?: Record<string, string>) => void;
  seleccao: Seleccao | null;
  fecharSeleccao: () => void;
  obterTexto: (id: string) => CampoTexto | undefined;
  obterImagem: (id: string) => CampoImagem | undefined;
  actualizarCampo: (id: string, valor: CampoTexto | CampoImagem) => void;
  reporCampo: (id: string) => void;
  obterImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => string | null | undefined;
  actualizarImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video', url: string | null) => void;
  reporImagemRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => void;
  obterCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string) => string | undefined;
  actualizarCampoRegisto: (tipo: TipoRegistoCms, idRegisto: string, campo: string, valor: string) => void;
  registarRascunhoLocal: (rascunho: EditorRascunho | null) => void;
};

const Ctx = createContext<EditorContextValue | null>(null);

function eCampoTexto(v: unknown): v is CampoTexto {
  return !!v && typeof v === 'object' && !Array.isArray(v) && ('pt' in (v as object) || 'en' in (v as object) || 'tamanho' in (v as object) || 'peso' in (v as object) || 'italico' in (v as object));
}
function eCampoImagem(v: unknown): v is CampoImagem {
  return !!v && typeof v === 'object' && !Array.isArray(v) && ('url' in (v as object) || 'altura' in (v as object) || 'largura' in (v as object) || 'semVideo' in (v as object));
}

export function ContentProvider({
  children,
  pagina,
  publicado,
  modoEmbutidoInicial = false,
}: {
  children: React.ReactNode;
  pagina: string;
  publicado: EditorRascunho | null;
  modoEmbutidoInicial?: boolean;
}) {
  const [modoEdicao, setModoEdicao] = useState(modoEmbutidoInicial);
  const [modoEmbutido] = useState(modoEmbutidoInicial);
  const [rascunho, setRascunho] = useState<EditorRascunho | null>(null);
  const [versao, setVersao] = useState(0);
  const [idiomaPainel, setIdiomaPainel] = useState<'pt' | 'en'>('pt');
  const [seleccao, setSeleccao] = useState<Seleccao | null>(null);
  const origemPainelRef = useRef(false);
  const prontoEnviadoRef = useRef(false);

  useEffect(() => {
    if (!modoEmbutido) return;
    document.documentElement.dataset.editor = '1';
    if (window.parent === window) return;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { tipo?: string; pagina?: string; rascunho?: EditorRascunho | null; versao?: number } | undefined;
      if (!data || typeof data !== 'object' || !data.tipo) return;
      if (data.tipo === 'EDITOR_PING') {
        window.parent.postMessage({ tipo: 'EDITOR_PRONTO', pagina } satisfies MsgDoSite, window.location.origin);
        return;
      }
      if (data.tipo === 'EDITOR_MODO') {
        setModoEdicao((data as { ativo?: boolean }).ativo !== false);
        return;
      }
      if (data.tipo === 'EDITOR_INIT' && data.pagina === pagina) {
        origemPainelRef.current = true;
        setModoEdicao(true);
        setRascunho(data.rascunho ?? null);
        setVersao(typeof data.versao === 'number' ? data.versao : 0);
        window.setTimeout(() => { origemPainelRef.current = false; }, 0);
      }
      if (data.tipo === 'EDITOR_ATUALIZAR_RASCUNHO') {
        origemPainelRef.current = true;
        setRascunho(data.rascunho ?? null);
        setVersao(typeof data.versao === 'number' ? data.versao : 0);
        window.setTimeout(() => { origemPainelRef.current = false; }, 0);
      }
    };
    window.addEventListener('message', onMessage);
    if (!prontoEnviadoRef.current) {
      prontoEnviadoRef.current = true;
      window.parent.postMessage({ tipo: 'EDITOR_PRONTO', pagina } satisfies MsgDoSite, window.location.origin);
    }
    return () => {
      window.removeEventListener('message', onMessage);
      delete document.documentElement.dataset.editor;
    };
  }, [pagina, modoEmbutido]);

  useEffect(() => {
    if (!modoEdicao) return;
    const onClick = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement | null;
      const link = alvo?.closest?.('a, button');
      if (!link) return;
      // permitir botões/links marcados como controlos do editor
      if ((link as HTMLElement).dataset.editorAllow === 'true') return;
      e.preventDefault();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [modoEdicao]);

  const seleccionar = useCallback((id: string, tipo: 'texto' | 'imagem' | 'botao', el: HTMLElement, srcAtual?: string | null, textoAtual?: string) => {
    if (!modoEdicao || window.parent === window) return;
    const r = el.getBoundingClientRect();
    setSeleccao({ id, tipo, rect: r, srcAtual, textoAtual });
    window.parent.postMessage({
      tipo: 'EDITOR_SELECCIONAR',
      id,
      tipoCampo: tipo,
      rect: { top: r.top, left: r.left, width: r.width, height: r.height, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight },
    } satisfies MsgDoSite, window.location.origin);
  }, [modoEdicao]);

  const seleccionarImagemRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video' | 'galeria', rotulo: string, el: HTMLElement, srcAtual?: string | null, indiceGaleria?: number, galeriaOriginal?: Array<string | { src: string; legenda?: string; legendaEn?: string }>) => {
    if (!modoEdicao || window.parent === window) return;
    const r = el.getBoundingClientRect();
    const id = `registo:${tipo}:${idRegisto}:${campo}${typeof indiceGaleria === 'number' ? ':' + indiceGaleria : ''}`;
    setSeleccao({ id, tipo: 'imagem-registo', rect: r, srcAtual, registo: { tipo, id: idRegisto, campo, rotulo, indiceGaleria, galeriaOriginal } });
  }, [modoEdicao]);

  const seleccionarTextoRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, rotulo: string, el: HTMLElement, textos?: Record<string, string>) => {
    if (!modoEdicao || window.parent === window) return;
    const r = el.getBoundingClientRect();
    const id = `registo-texto:${tipo}:${idRegisto}`;
    setSeleccao({ id, tipo: 'registo-texto', rect: r, registo: { tipo, id: idRegisto, rotulo, textos } });
  }, [modoEdicao]);

  const fecharSeleccao = useCallback(() => setSeleccao(null), []);

  const obterTexto = useCallback((id: string): CampoTexto | undefined => {
    const r = rascunho?.campos?.[id];
    if (eCampoTexto(r)) return r;
    const p = publicado?.campos?.[id];
    if (eCampoTexto(p)) return p;
    return undefined;
  }, [rascunho, publicado]);

  const obterImagem = useCallback((id: string): CampoImagem | undefined => {
    const r = rascunho?.campos?.[id];
    if (eCampoImagem(r)) return r;
    const p = publicado?.campos?.[id];
    if (eCampoImagem(p)) return p;
    return undefined;
  }, [rascunho, publicado]);

  const actualizarCampo = useCallback((id: string, valor: CampoTexto | CampoImagem) => {
    setRascunho((prev) => {
      const base: EditorRascunho = prev ? { ...prev, campos: { ...(prev.campos ?? {}) } } : { campos: {} };
      base.campos = { ...(base.campos ?? {}), [id]: valor };
      if (window.parent !== window) {
        window.parent.postMessage({ tipo: 'EDITOR_RASCUNHO_ALTERADO', rascunho: base, temAlteracoes: true } satisfies MsgDoSite, window.location.origin);
      }
      return base;
    });
  }, []);

  const reporCampo = useCallback((id: string) => {
    setRascunho((prev) => {
      if (!prev?.campos) return prev;
      const campos = { ...prev.campos };
      delete campos[id];
      const base = { ...prev, campos };
      if (window.parent !== window) {
        window.parent.postMessage({ tipo: 'EDITOR_RASCUNHO_ALTERADO', rascunho: base, temAlteracoes: true } satisfies MsgDoSite, window.location.origin);
      }
      return base;
    });
  }, []);

  const obterImagemRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video'): string | null | undefined => {
    const patch = rascunho?.registos?.[tipo]?.[idRegisto]?.campos?.[campo];
    if (patch === null) return null;
    if (typeof patch === 'string') {
      const v = patch.trim();
      if (!v) return null; // apagada
      return v;
    }
    return undefined;
  }, [rascunho]);

  const actualizarImagemRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video', url: string | null) => {
    setRascunho((prev) => {
      const base: EditorRascunho = prev ? { ...prev } : {};
      const registos = { ...(base.registos ?? {}) };
      const grupo = { ...((registos as any)[tipo] ?? {}) };
      const item = { ...(grupo[idRegisto] ?? {}) };
      const campos = { ...(item.campos ?? {}) };
      campos[campo] = url ?? '';
      item.campos = campos;
      grupo[idRegisto] = item;
      (registos as any)[tipo] = grupo;
      base.registos = registos;
      if (window.parent !== window) {
        window.parent.postMessage({ tipo: 'EDITOR_RASCUNHO_ALTERADO', rascunho: base, temAlteracoes: true } satisfies MsgDoSite, window.location.origin);
      }
      return base;
    });
  }, []);

  const reporImagemRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: 'imagem' | 'logo' | 'video') => {
    setRascunho((prev) => {
      if (!prev?.registos) return prev;
      const registos = { ...(prev.registos as any) };
      const grupo = { ...(registos[tipo] ?? {}) };
      const item = { ...(grupo[idRegisto] ?? {}) };
      const campos = { ...(item.campos ?? {}) };
      delete campos[campo];
      if (Object.keys(campos).length === 0) delete item.campos;
      else item.campos = campos;
      if (Object.keys(item).length === 0) delete grupo[idRegisto];
      else grupo[idRegisto] = item;
      if (Object.keys(grupo).length === 0) delete registos[tipo];
      else registos[tipo] = grupo;
      const base = { ...prev, registos };
      if (window.parent !== window) {
        window.parent.postMessage({ tipo: 'EDITOR_RASCUNHO_ALTERADO', rascunho: base, temAlteracoes: true } satisfies MsgDoSite, window.location.origin);
      }
      return base;
    });
  }, []);

  const obterCampoRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: string): string | undefined => {
    const v = (rascunho?.registos as any)?.[tipo]?.[idRegisto]?.campos?.[campo];
    return typeof v === 'string' ? v : undefined;
  }, [rascunho]);

  const actualizarCampoRegisto = useCallback((tipo: TipoRegistoCms, idRegisto: string, campo: string, valor: string) => {
    setRascunho((prev) => {
      const base: EditorRascunho = prev ? { ...prev } : {};
      const registos = { ...(base.registos ?? {}) } as any;
      const grupo = { ...(registos[tipo] ?? {}) };
      const item = { ...(grupo[idRegisto] ?? {}) };
      const campos = { ...(item.campos ?? {}) };
      campos[campo] = valor;
      item.campos = campos;
      grupo[idRegisto] = item;
      registos[tipo] = grupo;
      base.registos = registos;
      if (window.parent !== window) {
        window.parent.postMessage({ tipo: 'EDITOR_RASCUNHO_ALTERADO', rascunho: base, temAlteracoes: true } satisfies MsgDoSite, window.location.origin);
      }
      return base;
    });
  }, []);

  const registarRascunhoLocal = useCallback((r: EditorRascunho | null) => { setRascunho(r); }, []);

  const value = useMemo<EditorContextValue>(() => ({
    modoEdicao, modoEmbutido, pagina, publicado, rascunho, versao, idiomaPainel, setIdiomaPainel,
    seleccionar, seleccionarImagemRegisto, seleccionarTextoRegisto, seleccao, fecharSeleccao, obterTexto, obterImagem, actualizarCampo, reporCampo,
    obterImagemRegisto, actualizarImagemRegisto, reporImagemRegisto, obterCampoRegisto, actualizarCampoRegisto, registarRascunhoLocal,
  }), [modoEdicao, modoEmbutido, pagina, publicado, rascunho, versao, idiomaPainel, seleccionar, seleccionarImagemRegisto, seleccionarTextoRegisto, seleccao, fecharSeleccao, obterTexto, obterImagem, actualizarCampo, reporCampo, obterImagemRegisto, actualizarImagemRegisto, reporImagemRegisto, obterCampoRegisto, actualizarCampoRegisto, registarRascunhoLocal]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {modoEdicao && seleccao && <EditorOverlay key={seleccao.id + ':' + String(seleccao.rect.top)} seleccao={seleccao} aoFechar={fecharSeleccao} obterTexto={obterTexto} actualizarCampo={actualizarCampo} reporCampo={reporCampo} obterImagem={obterImagem} actualizarCampoImagem={actualizarCampo} obterImagemRegisto={obterImagemRegisto} actualizarImagemRegisto={actualizarImagemRegisto} reporImagemRegisto={reporImagemRegisto} obterCampoRegisto={obterCampoRegisto} actualizarCampoRegisto={actualizarCampoRegisto} />}
    </Ctx.Provider>
  );
}

export function useEditor() {
  return useContext(Ctx);
}

export function useEditorObrigatorio(): EditorContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEditorObrigatorio deve ser usado dentro de ContentProvider');
  return ctx;
}
