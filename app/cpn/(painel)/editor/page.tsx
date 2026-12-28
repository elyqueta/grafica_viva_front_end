'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, Send, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';
import { ToastPainel } from '../../components/ToastPainel';
import type { EditorRascunho, PaginaEditorDados } from '../../../lib/editor-types';

type MsgDoSite =
  | { tipo: 'EDITOR_PRONTO'; pagina: string }
  | { tipo: 'EDITOR_RASCUNHO_ALTERADO'; rascunho: EditorRascunho; temAlteracoes: boolean }
  | { tipo: 'EDITOR_PEDIR_GUARDAR' };

type Estado = 'sem_alteracoes' | 'por_guardar' | 'a_guardar' | 'guardado' | 'a_publicar' | 'publicado' | 'erro';

const PAGINAS = [
  { id: 'home', nome: 'Início', caminho: '/' },
  { id: 'servicos', nome: 'Serviços', caminho: '/servicos' },
  { id: 'portfolio', nome: 'Portfólio', caminho: '/portfolio' },
  { id: 'manifesto', nome: 'Manifesto', caminho: '/manifesto' },
  { id: 'sobre', nome: 'Sobre', caminho: '/sobre' },
  { id: 'blog', nome: 'Blog', caminho: '/blog' },
  { id: 'parceiros', nome: 'Parceiros', caminho: '/parceiros' },
  { id: 'contactos', nome: 'Contactos', caminho: '/contactos' },
] as const;

type PaginaId = (typeof PAGINAS)[number]['id'];
type ParceiroOpcao = { slug: string; nome: string };
type BlogOpcao = { slug: string; titulo: string };

export default function EditorPagina() {
  const { fetchProtegido, papel } = usePainelAuth();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [pagina, setPagina] = useState<PaginaId>('home');
  const [dispositivo, setDispositivo] = useState<'pc' | 'telemovel'>('pc');
  const [idioma, setIdioma] = useState<'pt' | 'en'>('pt');
  const [rascunho, setRascunho] = useState<EditorRascunho | null>(null);
  const [versao, setVersao] = useState(0);
  const [estado, setEstado] = useState<Estado>('sem_alteracoes');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [toast, setToast] = useState<{ variante: 'sucesso' | 'erro' | 'aviso' | 'info'; titulo: string; mensagem: string } | null>(null);
  const [conflito, setConflito] = useState<{ versaoServidor: number; rascunhoServidor: EditorRascunho | null } | null>(null);
  const [pronto, setPronto] = useState(false);
  const [barraVisivel, setBarraVisivel] = useState(true);
  const [parceirosOpcoes, setParceirosOpcoes] = useState<ParceiroOpcao[]>([]);
  const [parceiroSlug, setParceiroSlug] = useState<string>('');
  const [blogOpcoes, setBlogOpcoes] = useState<BlogOpcao[]>([]);
  const [blogSlug, setBlogSlug] = useState<string>('');
  const [portfolioOpcoes, setPortfolioOpcoes] = useState<BlogOpcao[]>([]);
  const [portfolioSlug, setPortfolioSlug] = useState<string>('');
  const rascunhoRef = useRef<EditorRascunho | null>(null);
  const versaoRef = useRef(0);
  const paginaRef = useRef<PaginaId>(pagina);
  const guardarRef = useRef<(automatico?: boolean) => Promise<boolean>>(async () => false);
  const autosaveTimerRef = useRef<number | null>(null);
  const estadoRef = useRef<Estado>('sem_alteracoes');
  const limparScrollRef = useRef<(() => void) | null>(null);
  const paginaApiRef = useRef<string>('home');

  const paginaActual = PAGINAS.find((p) => p.id === pagina) ?? PAGINAS[0];
  const paginaApi = pagina === 'parceiros' && parceiroSlug
    ? 'parceiros-detalhe'
    : pagina === 'blog' && blogSlug
      ? 'blog-detalhe'
      : pagina === 'portfolio' && portfolioSlug
        ? 'portfolio-detalhe'
        : pagina;
  const caminhoActual = pagina === 'parceiros' && parceiroSlug
    ? `/parceiros/${parceiroSlug}`
    : pagina === 'blog' && blogSlug
      ? `/blog/${blogSlug}`
      : pagina === 'portfolio' && portfolioSlug
        ? `/portfolio/${portfolioSlug}`
        : paginaActual.caminho;

  useEffect(() => { paginaRef.current = pagina; }, [pagina]);
  useEffect(() => { paginaApiRef.current = paginaApi; }, [paginaApi]);

  const enviarParaIframe = useCallback((msg: unknown) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(msg, window.location.origin);
  }, []);

  const carregarRascunho = useCallback(async (paginaAlvo: string) => {
    const res = await fetchProtegido(`/api/v1/conteudos/paginas/${paginaAlvo}/rascunho`);
    if (!res) return null;
    const json = await lerResposta<{ dados: PaginaEditorDados }>(res);
    return json.dados;
  }, [fetchProtegido]);

  useEffect(() => {
    if (pagina !== 'parceiros') return;
    if (parceirosOpcoes.length > 0) return;
    void (async () => {
      try {
        const res = await fetchProtegido('/api/v1/conteudos/parceiros');
        if (!res) return;
        const json = await lerResposta<{ dados: Array<{ slug: string; nome: string }> }>(res);
        setParceirosOpcoes((json.dados ?? []).map((p) => ({ slug: p.slug, nome: p.nome })));
      } catch {
        // silencioso: a listagem continua disponível
      }
    })();
  }, [pagina, parceirosOpcoes.length, fetchProtegido]);

  useEffect(() => {
    if (pagina !== 'blog') return;
    if (blogOpcoes.length > 0) return;
    void (async () => {
      try {
        const res = await fetchProtegido('/api/v1/conteudos/artigos?limite=50');
        if (!res) return;
        const json = await lerResposta<{ dados: Array<{ slug: string; titulo: string }> }>(res);
        setBlogOpcoes((json.dados ?? []).map((p) => ({ slug: p.slug, titulo: p.titulo })));
      } catch {
        // silencioso
      }
    })();
  }, [pagina, blogOpcoes.length, fetchProtegido]);

  useEffect(() => {
    if (pagina !== 'portfolio') return;
    if (portfolioOpcoes.length > 0) return;
    void (async () => {
      try {
        const res = await fetchProtegido('/api/v1/conteudos/projetos?limite=50');
        if (!res) return;
        const json = await lerResposta<{ dados: Array<{ slug: string; titulo: string }> }>(res);
        setPortfolioOpcoes((json.dados ?? []).map((p) => ({ slug: p.slug, titulo: p.titulo })));
      } catch {
        // silencioso
      }
    })();
  }, [pagina, portfolioOpcoes.length, fetchProtegido]);

  useEffect(() => { rascunhoRef.current = rascunho; }, [rascunho]);
  useEffect(() => { versaoRef.current = versao; }, [versao]);
  useEffect(() => { estadoRef.current = estado; }, [estado]);

  async function guardarSeNecessarioAntesDeTrocar(): Promise<boolean> {
    if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
    if ((estadoRef.current === 'por_guardar' || estadoRef.current === 'erro') && rascunhoRef.current) {
      return await guardarRef.current(true);
    }
    return true;
  }

  function resetEditorLocal() {
    setRascunho(null);
    rascunhoRef.current = null;
    setVersao(0);
    versaoRef.current = 0;
    setEstado('sem_alteracoes');
    estadoRef.current = 'sem_alteracoes';
    setMensagem(null);
    setPronto(false);
    setBarraVisivel(true);
  }

  async function mudarPagina(nova: PaginaId) {
    if (nova === paginaRef.current && !((nova === 'parceiros' && parceiroSlug) || (nova === 'blog' && blogSlug))) return;
    const ok = await guardarSeNecessarioAntesDeTrocar();
    if (!ok) return;
    paginaRef.current = nova;
    setPagina(nova);
    setParceiroSlug('');
    setBlogSlug('');
    resetEditorLocal();
  }

  async function mudarParceiro(slug: string) {
    if (slug === parceiroSlug) return;
    const ok = await guardarSeNecessarioAntesDeTrocar();
    if (!ok) return;
    setParceiroSlug(slug);
    resetEditorLocal();
  }

  async function mudarBlogSlug(slug: string) {
    if (slug === blogSlug) return;
    const ok = await guardarSeNecessarioAntesDeTrocar();
    if (!ok) return;
    setBlogSlug(slug);
    resetEditorLocal();
  }

  async function mudarPortfolioSlug(slug: string) {
    if (slug === portfolioSlug) return;
    const ok = await guardarSeNecessarioAntesDeTrocar();
    if (!ok) return;
    setPortfolioSlug(slug);
    resetEditorLocal();
  }

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as MsgDoSite | undefined;
      if (!data || typeof data !== 'object' || !('tipo' in data)) return;

      if (data.tipo === 'EDITOR_PRONTO') {
        const paginaAlvo = paginaApiRef.current;
        if (data.pagina !== paginaAlvo) return;
        setPronto(true);
        // Se já temos alterações locais por guardar, não sobrescrever com o servidor.
        if (estadoRef.current === 'por_guardar' || estadoRef.current === 'a_guardar') {
          enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: paginaAlvo, rascunho: rascunhoRef.current, versao: versaoRef.current });
          return;
        }
        void (async () => {
          try {
            const dados = await carregarRascunho(paginaAlvo);
            if (paginaRef.current !== paginaAlvo) return;
            const r = dados?.rascunho ?? null;
            const v = dados?.versao ?? 0;
            setRascunho(r);
            setVersao(v);
            rascunhoRef.current = r;
            versaoRef.current = v;
            enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: paginaAlvo, rascunho: r, versao: v });
            setEstado(r ? 'guardado' : 'sem_alteracoes');
            setMensagem(r ? 'Existem alterações não publicadas.' : null);
          } catch (e) {
            if (paginaRef.current !== paginaAlvo) return;
            // Mesmo sem rascunho, activa o editor para permitir edição local.
            enviarParaIframe({ tipo: 'EDITOR_INIT', pagina: paginaAlvo, rascunho: rascunhoRef.current, versao: versaoRef.current });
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
    return () => {
      if (limparScrollRef.current) { limparScrollRef.current(); limparScrollRef.current = null; }
    };
  }, []);

  useEffect(() => {
    function antesDeSair() {
      if (estadoRef.current === 'por_guardar') {
        // tentativa de guardar automaticamente ao sair
        try {
          fetch(`/api/v1/conteudos/paginas/${paginaApiRef.current}/rascunho`, {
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

  async function carregarConflito() {
    try {
      const dados = await carregarRascunho(paginaApiRef.current);
      if (dados) setConflito({ versaoServidor: dados.versao ?? 0, rascunhoServidor: dados.rascunho ?? null });
      else setConflito({ versaoServidor: versaoRef.current, rascunhoServidor: null });
    } catch {
      setConflito({ versaoServidor: versaoRef.current, rascunhoServidor: null });
    }
  }

  async function guardarRascunho(automatico = false, forcar = false): Promise<boolean> {
    const paginaAlvo = paginaRef.current;
    if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
    if (estadoRef.current === 'a_guardar' || estadoRef.current === 'a_publicar') return false;
    if (!rascunhoRef.current) return false;
    estadoRef.current = 'a_guardar';
    setEstado('a_guardar');
    setMensagem(null);
    try {
      const paginaApiAlvo = paginaApiRef.current;
      // Sincroniza versão antes de guardar para evitar conflito (mantém as alterações locais).
      try {
        const maisRecente = await carregarRascunho(paginaApiAlvo);
        if (maisRecente && typeof maisRecente.versao === 'number') {
          versaoRef.current = maisRecente.versao;
          setVersao(maisRecente.versao);
        }
      } catch { /* segue com a versão local */ }

      const res = await fetchProtegido(`/api/v1/conteudos/paginas/${paginaApiAlvo}/rascunho`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseVersao: versaoRef.current, rascunho: rascunhoRef.current }),
      });
      if (!res) return false;
      if (res.status === 409) {
        estadoRef.current = 'erro';
        setEstado('erro');
        setMensagem('A página foi alterada por outra pessoa.');
        await carregarConflito();
        return false;
      }
      const json = await lerResposta<{ dados: { versao: number; rascunho: EditorRascunho } }>(res);
      if (paginaApiRef.current !== paginaApiAlvo) return false;
      setVersao(json.dados.versao);
      versaoRef.current = json.dados.versao;
      setConflito(null);
      setEstado('guardado');
      setMensagem('Rascunho guardado automaticamente.');
      if (!automatico) setToast({ variante: 'sucesso', titulo: 'Guardado', mensagem: 'Rascunho guardado.' });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Não foi possível guardar o rascunho.';
      if (msg.toLowerCase().includes('conflito') || msg.toLowerCase().includes('alterada por outra')) {
        estadoRef.current = 'erro';
        setEstado('erro');
        setMensagem(msg);
        await carregarConflito();
        return false;
      }
      setEstado('erro');
      setMensagem(msg);
      setToast({ variante: 'erro', titulo: 'Não foi possível guardar', mensagem: msg });
      return false;
    }
  }

  guardarRef.current = guardarRascunho;

  async function publicar() {
    const paginaApiAlvo = paginaApiRef.current;
    if (autosaveTimerRef.current) { window.clearTimeout(autosaveTimerRef.current); autosaveTimerRef.current = null; }
    if (estadoRef.current === 'por_guardar') {
      const ok = await guardarRascunho();
      if (!ok) return;
    }
    estadoRef.current = 'a_publicar';
    setEstado('a_publicar');
    setMensagem(null);
    try {
      // Sincroniza versão antes de publicar para evitar conflito.
      try {
        const maisRecente = await carregarRascunho(paginaApiAlvo);
        if (maisRecente && typeof maisRecente.versao === 'number') {
          versaoRef.current = maisRecente.versao;
          setVersao(maisRecente.versao);
        }
      } catch { /* segue com a versão local */ }

      const res = await fetchProtegido(`/api/v1/conteudos/paginas/${paginaApiAlvo}/publicar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseVersao: versaoRef.current }),
      });
      if (!res) return;
      const json = await lerResposta<{ dados: { versao: number } }>(res);
      if (paginaApiRef.current !== paginaApiAlvo) return;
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

  const iframeSrc = `${caminhoActual}?editar=1&lang=${idioma}`;

  return (
    <div className="flex h-[calc(100svh-49px)] flex-col lg:h-[100svh]">
      <div className={`border-b border-black/10 bg-white px-2 py-1.5 transition-all duration-300 sm:px-3 sm:py-2 ${barraVisivel ? 'max-h-40 translate-y-0 opacity-100' : 'max-h-0 -translate-y-2 overflow-hidden border-b-0 px-2 py-0 opacity-0 sm:px-3 sm:py-0'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-semibold text-black">
                {paginaActual.nome}{(pagina === 'parceiros' && parceiroSlug) || (pagina === 'blog' && blogSlug) || (pagina === 'portfolio' && portfolioSlug) ? <span className="text-black/40"> · Detalhe</span> : null}
                <span className="hidden text-black/40 sm:inline"> · Editor visual</span>
              </p>
            </div>
            <div className="flex items-center overflow-x-auto rounded-sm border border-black/10 bg-white p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {PAGINAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-editor-allow="true"
                  onClick={() => mudarPagina(p.id)}
                  className={`shrink-0 rounded-sm px-2 py-1.5 text-xs font-medium sm:px-2.5 ${pagina === p.id ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}
                >
                  {p.nome}
                </button>
              ))}
              {pagina === 'parceiros' && (
                <select
                  value={parceiroSlug}
                  onChange={(e) => void mudarParceiro(e.target.value)}
                  className="max-w-[10rem] rounded-sm border border-black/10 bg-white px-2 py-1.5 text-xs text-black/70 sm:max-w-[14rem]"
                  aria-label="Escolher parceiro"
                >
                  <option value="">Listagem</option>
                  {parceirosOpcoes.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.nome}</option>
                  ))}
                </select>
              )}
              {pagina === 'blog' && (
                <select
                  value={blogSlug}
                  onChange={(e) => void mudarBlogSlug(e.target.value)}
                  className="max-w-[10rem] rounded-sm border border-black/10 bg-white px-2 py-1.5 text-xs text-black/70 sm:max-w-[14rem]"
                  aria-label="Escolher artigo"
                >
                  <option value="">Listagem</option>
                  {blogOpcoes.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.titulo}</option>
                  ))}
                </select>
              )}
              {pagina === 'portfolio' && (
                <select
                  value={portfolioSlug}
                  onChange={(e) => void mudarPortfolioSlug(e.target.value)}
                  className="max-w-[10rem] rounded-sm border border-black/10 bg-white px-2 py-1.5 text-xs text-black/70 sm:max-w-[14rem]"
                  aria-label="Escolher projecto"
                >
                  <option value="">Listagem</option>
                  {portfolioOpcoes.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.titulo}</option>
                  ))}
                </select>
              )}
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
              <button type="button" data-editor-allow="true" onClick={() => setIdioma('pt')} className={`rounded-sm px-2 py-1.5 text-xs font-medium sm:px-2.5 ${idioma === 'pt' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>PT</button>
              <button type="button" data-editor-allow="true" onClick={() => setIdioma('en')} className={`rounded-sm px-2 py-1.5 text-xs font-medium sm:px-2.5 ${idioma === 'en' ? 'bg-black text-white' : 'text-black/60 hover:bg-black/5'}`}>EN</button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" data-editor-allow="true" onClick={() => { if (mensagem || estado === 'erro') setToast({ variante: estado === 'erro' ? 'erro' : 'info', titulo: estado === 'erro' ? 'Problema ao guardar/publicar' : 'Estado', mensagem: mensagem || etiquetaEstado }); }} className="hidden min-w-0 items-center gap-2 text-xs sm:flex cursor-pointer" title={mensagem || etiquetaEstado}>
              {estado === 'erro' ? <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" /> : estado === 'publicado' || estado === 'guardado' ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> : estado === 'a_guardar' || estado === 'a_publicar' ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-black/50" /> : <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />}
              <span className="truncate font-medium text-black/60">{etiquetaEstado}</span>
            </button>
            <button type="button" data-editor-allow="true" onClick={() => void publicar()} disabled={estado === 'a_guardar' || estado === 'a_publicar' || (estado === 'sem_alteracoes' && !rascunho)} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50 sm:px-3">
              <Send className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Publicar</span>
            </button>
          </div>
        </div>
      </div>
      {toast && <ToastPainel variante={toast.variante} titulo={toast.titulo} mensagem={toast.mensagem} onFechar={() => setToast(null)} />}
      {conflito && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-sm border border-black/10 bg-white p-5 shadow-2xl">
            <p className="text-xs font-semibold tracking-widest text-black/40">[conflito de versão]</p>
            <h3 className="mt-2 text-lg font-extrabold text-black">Esta página foi alterada por outra pessoa</h3>
            <p className="mt-3 text-sm leading-relaxed text-black/65">
              Existe uma versão mais recente no servidor (versão {conflito.versaoServidor}). Pode recarregar essa versão ou manter as suas alterações e guardar por cima.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setConflito(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={async () => {
                const r = conflito.rascunhoServidor;
                const v = conflito.versaoServidor;
                setRascunho(r);
                rascunhoRef.current = r;
                setVersao(v);
                versaoRef.current = v;
                setConflito(null);
                setEstado(r ? 'guardado' : 'sem_alteracoes');
            setMensagem(r ? 'Existem alterações não publicadas.' : null);
                estadoRef.current = r ? 'guardado' : 'sem_alteracoes';
                setMensagem('Versão mais recente carregada.');
                enviarParaIframe({ tipo: 'EDITOR_ATUALIZAR_RASCUNHO', rascunho: r, versao: v });
              }} className="cursor-pointer rounded-full border border-black/15 px-4 py-2 text-sm font-semibold text-black hover:bg-black/5">Recarregar versão do servidor</button>
              <button type="button" onClick={async () => {
                const v = conflito.versaoServidor;
                setVersao(v);
                versaoRef.current = v;
                setConflito(null);
                await guardarRascunho(false);
              }} className="cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Manter as minhas alterações e guardar</button>
            </div>
          </div>
        </div>
      )}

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
              if (!win) return;
              try {
                win.postMessage({ tipo: 'EDITOR_PING' }, window.location.origin);
              } catch { /* iframe pode estar a navegar */ }
              if (limparScrollRef.current) {
                try { limparScrollRef.current(); } catch { /* ignore */ }
                limparScrollRef.current = null;
              }
              try {
                // evita acesso cross-origin se o iframe navegou para fora
                if (win.location.origin !== window.location.origin) return;
                let lastY = win.scrollY || 0;
                const onScroll = () => {
                  try {
                    if (window.innerWidth < 1024) { setBarraVisivel(true); return; }
                    const y = win.scrollY || 0;
                    const delta = y - lastY;
                    if (Math.abs(delta) > 10) {
                      setBarraVisivel(delta < 0 || y < 40);
                      lastY = y;
                    }
                  } catch { /* ignore */ }
                };
                win.addEventListener('scroll', onScroll, { passive: true });
                limparScrollRef.current = () => {
                  try { win.removeEventListener('scroll', onScroll); } catch { /* ignore */ }
                };
              } catch {
                // iframe cross-origin ou indisponível
              }
            }}
          />
        </div>
      </div>
      {!pronto && <p className="px-3 py-1 text-xs text-black/45">A carregar a página no editor...</p>}
    </div>
  );
}
