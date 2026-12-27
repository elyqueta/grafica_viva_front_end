'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, Save, Send, Globe, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';
import { ToastPainel } from '../../components/ToastPainel';
import type { EditorRascunho, PaginaEditorDados } from '../../../lib/editor-types';

type MsgDoSite =
  | { tipo: 'EDITOR_PRONTO'; pagina: string }
  | { tipo: 'EDITOR_RASCUNHO_ALTERADO'; rascunho: EditorRascunho; temAlteracoes: boolean }
  | { tipo: 'EDITOR_PEDIR_GUARDAR' };

type Estado = 'sem_alteracoes' | 'por_guardar' | 'a_guardar' | 'guardado' | 'a_publicar' | 'publicado' | 'erro';

export default function EditorPagina() {
  const { fetchProtegido } = usePainelAuth();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [dispositivo, setDispositivo] = useState<'pc' | 'telemovel'>('pc');
  const [idioma, setIdioma] = useState<'pt' | 'en'>('pt');
  const [rascunho, setRascunho] = useState<EditorRascunho | null>(null);
  const [versao, setVersao] = useState(0);
  const [estado, setEstado] = useState<Estado>('sem_alteracoes');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [toast, setToast] = useState<{ variante: 'sucesso' | 'erro' | 'aviso' | 'info'; titulo: string; mensagem: string } | null>(null);
  const [pronto, setPronto] = useState(false);
  const rascunhoRef = useRef<EditorRascunho | null>(null);
  const versaoRef = useRef(0);
  const guardarRef = useRef<(automatico?: boolean) => Promise<boolean>>(async () => false);
  const autosaveTimerRef = useRef<number | null>(null);
  const estadoRef = useRef<Estado>('sem_alteracoes');

  const enviarParaIframe = useCallback((msg: unknown) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(msg, window.location.origin);
  }, []);

  const carregarRascunho = useCallback(async () => {
    const res = await fetchProtegido('/api/v1/conteudos/paginas/home/rascunho');
    if (!res) return null;
    const json = await lerResposta<{ dados: PaginaEditorDados }>(res);
    return json.dados;
  }, [fetchProtegido]);

  useEffect(() => { rascunhoRef.current = rascunho; }, [rascunho]);
  useEffect(() => { versaoRef.current = versao; }, [versao]);
  useEffect(() => { estadoRef.current = estado; }, [estado]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as MsgDoSite | undefined;
      if (!data || typeof data !== 'object' || !('tipo' in data)) return;

      if (data.tipo === 'EDITOR_PRONTO') {
        setPronto(true);
        // Se já temos alterações locais por guardar, não sobrescrever com o servidor.
        if (estadoRef.current === 'por_guardar' || estadoRef.current === 'a_guardar') {
          enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: 'home', rascunho: rascunhoRef.current, versao: versaoRef.current });
          return;
        }
        void (async () => {
          try {
            const dados = await carregarRascunho();
            const r = dados?.rascunho ?? null;
            const v = dados?.versao ?? 0;
            setRascunho(r);
            setVersao(v);
            rascunhoRef.current = r;
            versaoRef.current = v;
            enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: 'home', rascunho: r, versao: v });
            setEstado(r ? 'guardado' : 'sem_alteracoes');
          } catch (e) {
            // Mesmo sem rascunho, activa o editor para permitir edição local.
            enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: 'home', rascunho: rascunhoRef.current, versao: versaoRef.current });
            setMensagem(e instanceof Error ? e.message : 'Não foi possível carregar o rascunho.');
            setEstado('erro');
          }
        })();
      }

      if (data.tipo === 'EDITOR_RASCUNHO_ALTERADO') {
        setRascunho(data.rascunho ?? null);
        rascunhoRef.current = data.rascunho ?? null;
        setEstado('por_guardar');
        setMensagem(null);
        if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = window.setTimeout(() => {
          if (estadoRef.current !== 'a_guardar' && estadoRef.current !== 'a_publicar') {
            void guardarRef.current(true);
          }
        }, 1500);
      }

      if (data.tipo === 'EDITOR_PEDIR_GUARDAR') {
        void guardarRef.current();
      }
    }
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [carregarRascunho, enviarParaIframe]);

  useEffect(() => {
    function antesDeSair(e: BeforeUnloadEvent) {
      if (estadoRef.current === 'por_guardar') {
        // tentativa de guardar automaticamente ao sair
        try {
          fetch('/api/v1/conteudos/paginas/home/rascunho', {
            method: 'PUT',
            credentials: 'include',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ baseVersao: versaoRef.current, rascunho: rascunhoRef.current ?? { campos: {} } }),
          });
        } catch {}
      }
    }
    window.addEventListener('beforeunload', antesDeSair);
    return () => window.removeEventListener('beforeunload', antesDeSair);
  }, []);

  async function guardarRascunho(automatico = false): Promise<boolean> {
    if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
    if (estadoRef.current === 'a_guardar' || estadoRef.current === 'a_publicar') return false;
    if (!rascunhoRef.current) return false;
    estadoRef.current = 'a_guardar';
    setEstado('a_guardar');
    setMensagem(null);
    try {
      const res = await fetchProtegido('/api/v1/conteudos/paginas/home/rascunho', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseVersao: versaoRef.current, rascunho: rascunhoRef.current }),
      });
      if (!res) return false;
      const json = await lerResposta<{ dados: { versao: number; rascunho: EditorRascunho } }>(res);
      setVersao(json.dados.versao);
      versaoRef.current = json.dados.versao;
      setEstado('guardado');
      setMensagem('Rascunho guardado automaticamente.');
      if (!automatico) setToast({ variante: 'sucesso', titulo: 'Guardado', mensagem: 'Rascunho guardado.' });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Não foi possível guardar o rascunho.';
      setEstado('erro');
      setMensagem(msg);
      setToast({ variante: 'erro', titulo: 'Não foi possível guardar', mensagem: msg });
      return false;
    }
  }

  guardarRef.current = guardarRascunho;

  async function publicar() {
    if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
    if (estadoRef.current === 'por_guardar') {
      const ok = await guardarRascunho();
      if (!ok) return;
    }
    estadoRef.current = 'a_publicar';
    setEstado('a_publicar');
    setMensagem(null);
    try {
      const res = await fetchProtegido('/api/v1/conteudos/paginas/home/publicar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseVersao: versaoRef.current }),
      });
      if (!res) return;
      const json = await lerResposta<{ dados: { versao: number } }>(res);
      setVersao(json.dados.versao);
      versaoRef.current = json.dados.versao;
      setRascunho(null);
      rascunhoRef.current = null;
      if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
      estadoRef.current = 'publicado';
      setEstado('publicado');
      setMensagem('Alterações publicadas.');
      setToast({ variante: 'sucesso', titulo: 'Publicado', mensagem: 'As alterações foram publicadas no site.' });
      enviarParaIframe({ tipo: 'EDITOR_ATUALIZAR_RASCUNHO', rascunho: null, versao: json.dados.versao });
      if (iframeRef.current) {
        const src = iframeRef.current.src;
        iframeRef.current.src = src;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Não foi possível publicar.';
      setEstado('erro');
      setMensagem(msg);
      setToast({ variante: 'erro', titulo: 'Não foi possível publicar', mensagem: msg });
    }
  }

  const etiquetaEstado = {
    sem_alteracoes: 'Sem alterações',
    por_guardar: 'Alterações por guardar',
    a_guardar: 'A guardar...',
    guardado: 'Rascunho guardado',
    a_publicar: 'A publicar...',
    publicado: 'Publicado',
    erro: 'Ocorreu um problema',
  }[estado];

  const iframeSrc = `/?editar=1&lang=${idioma}`;

  return (
    <div className="flex h-[calc(100svh-49px)] flex-col lg:h-[100svh]">
      <div className="flex items-center justify-between gap-2 border-b border-black/10 bg-white px-3 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-black">Início <span className="hidden text-black/40 sm:inline">· Editor visual</span></p>
          </div>
          <div className="hidden items-center rounded-sm border border-black/10 bg-white p-0.5 sm:flex">
            <button type="button" data-editor-allow="true" onClick={() => setDispositivo('pc')} className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium ${dispositivo === 'pc' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>
              <Monitor className="h-3.5 w-3.5" /> PC
            </button>
            <button type="button" data-editor-allow="true" onClick={() => setDispositivo('telemovel')} className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium ${dispositivo === 'telemovel' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>
              <Smartphone className="h-3.5 w-3.5" /> Telemóvel
            </button>
          </div>
          <div className="flex items-center rounded-sm border border-black/10 bg-white p-0.5">
            <button type="button" data-editor-allow="true" onClick={() => setIdioma('pt')} className={`rounded-sm px-2.5 py-1.5 text-xs font-medium ${idioma === 'pt' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>PT</button>
            <button type="button" data-editor-allow="true" onClick={() => setIdioma('en')} className={`rounded-sm px-2.5 py-1.5 text-xs font-medium ${idioma === 'en' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>EN</button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
            {estado === 'erro' ? <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" /> : estado === 'publicado' || estado === 'guardado' ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> : estado === 'a_guardar' || estado === 'a_publicar' ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-black/50" /> : <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />}
            <span className="truncate font-medium text-black/60">{etiquetaEstado}</span>
          </div>
          <button type="button" data-editor-allow="true" onClick={() => void publicar()} disabled={estado === 'a_guardar' || estado === 'a_publicar' || (estado === 'sem_alteracoes' && !rascunho)} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50">
            <Send className="h-3.5 w-3.5" /> Publicar
          </button>
        </div>
      </div>
      {toast && <ToastPainel variante={toast.variante} titulo={toast.titulo} mensagem={toast.mensagem} onFechar={() => setToast(null)} />}

      <div className="min-h-0 flex-1 overflow-auto bg-white">
        <div className={`mx-auto h-full bg-white transition-all duration-300 ${dispositivo === 'telemovel' ? 'max-w-[390px] border-x border-black/10' : 'w-full'}`}>
          <iframe
            ref={iframeRef}
            key={iframeSrc}
            src={iframeSrc}
            title="Pré-visualização do site"
            className="block h-full w-full border-0"
            style={{ minHeight: '100%' }}
            onLoad={() => {
              const win = iframeRef.current?.contentWindow;
              if (win) win.postMessage({ tipo: 'EDITOR_PING' }, window.location.origin);
            }}
          />
        </div>
      </div>
      {!pronto && <p className="px-3 py-1 text-xs text-black/45">A carregar a página no editor...</p>}
    </div>
  );
}
