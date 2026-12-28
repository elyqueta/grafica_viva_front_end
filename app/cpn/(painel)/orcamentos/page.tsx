'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Archive, CheckCircle2, Clock, Download, Eye, Inbox, Loader2, Mail, Printer, Search, ShieldAlert, Trash2, X } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';

type Estado = 'NOVO' | 'LIDO' | 'EM_TRATAMENTO' | 'RESPONDIDO' | 'ARQUIVADO' | 'SPAM';
type Item = { id: string; referencia: string; nome: string; email: string; telefone: string; empresa: string | null; servico: string; descricao: string; prazo: string | null; estado: Estado; notaInterna?: string | null; criadoEm: string; actualizadoEm: string };
type ListaResposta = { dados: Item[]; meta?: { proximoCursor?: string | null } };
const ESTADOS: { valor: Estado; label: string }[] = [
  { valor: 'NOVO', label: 'Novo' }, { valor: 'LIDO', label: 'Lido' }, { valor: 'EM_TRATAMENTO', label: 'Em tratamento' },
  { valor: 'RESPONDIDO', label: 'Respondido' }, { valor: 'ARQUIVADO', label: 'Arquivado' }, { valor: 'SPAM', label: 'Spam' },
];
const labelEstado = (e: Estado) => ESTADOS.find((x) => x.valor === e)?.label ?? e;
const dataPt = (v: string) => new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));
const nomeServico = (v: string) => v.includes('-') && !v.includes(' ') ? v.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) : v;

function csvEscape(v: string) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function OrcamentosPage() {
  const { fetchProtegido, papel } = usePainelAuth();
  const router = useRouter();
  const eEditor = papel === 'EDITOR';
  const podeApagar = papel === 'ADMIN';
  const [items, setItems] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const [seleccionado, setSeleccionado] = useState<Item | null>(null);
  const [estado, setEstado] = useState<Estado>('NOVO');
  const [notaInterna, setNotaInterna] = useState('');
  const [aGuardar, setAGuardar] = useState(false);
  const [aApagar, setAApagar] = useState(false);
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'' | Estado>('');
  const [pesquisa, setPesquisa] = useState('');
  const [pesquisaAplicada, setPesquisaAplicada] = useState('');
  const [pdfHtml, setPdfHtml] = useState<string | null>(null);
  const pdfFrameRef = useRef<HTMLIFrameElement | null>(null);
  const [csvLinhas, setCsvLinhas] = useState<string[][] | null>(null);
  const [telefoneModal, setTelefoneModal] = useState<string | null>(null);

  async function carregar(opts?: { append?: boolean; cursor?: string | null; estado?: '' | Estado; pesquisa?: string }) {
    const append = opts?.append ?? false;
    const cur = opts?.cursor ?? null;
    const est = opts?.estado ?? filtroEstado;
    const pes = opts?.pesquisa ?? pesquisaAplicada;
    if (append) setACarregarMais(true); else { setLoading(true); setErro(null); }
    try {
      const qs = new URLSearchParams();
      if (est) qs.set('estado', est);
      if (pes.trim()) qs.set('pesquisa', pes.trim());
      if (cur) qs.set('cursor', cur);
      qs.set('limite', '20');
      const res = await fetchProtegido(`/api/v1/orcamentos?${qs.toString()}`);
      if (!res) return;
      const data = await lerResposta<ListaResposta>(res);
      const novos = data.dados ?? [];
      setItems((prev) => (append ? [...prev, ...novos] : novos));
      setCursor(data.meta?.proximoCursor ?? null);
    } catch { setErro('Não foi possível carregar os pedidos.'); }
    finally { setLoading(false); setACarregarMais(false); }
  }

  useEffect(() => {
    void carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada });
  }, [filtroEstado, pesquisaAplicada]);

  useEffect(() => {
    const t = window.setTimeout(() => setPesquisaAplicada(pesquisa), 350);
    return () => window.clearTimeout(t);
  }, [pesquisa]);

  function limparFiltros() {
    setPesquisa(''); setPesquisaAplicada(''); setFiltroEstado('');
  }

  function exportarCsv() {
    const linhas = [
      ['Referência', 'Nome', 'Email', 'Telefone', 'Empresa', 'Serviço', 'Estado', 'Prazo', 'Recebido', 'Descrição', 'Nota interna'],
      ...items.map((i) => [i.referencia, i.nome, i.email, i.telefone, i.empresa ?? '', nomeServico(i.servico), labelEstado(i.estado), i.prazo ?? '', dataPt(i.criadoEm), i.descricao, i.notaInterna ?? '']),
    ];
    setCsvLinhas(linhas);
  }

  function guardarCsv() {
    if (!csvLinhas) return;
    const csv = csvLinhas.map((l) => l.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `orcamentos-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  async function exportarPdf() {
    try {
      const qs = new URLSearchParams();
      if (filtroEstado) qs.set('estado', filtroEstado);
      if (pesquisaAplicada.trim()) qs.set('pesquisa', pesquisaAplicada.trim());
      const res = await fetchProtegido(`/api/v1/orcamentos/exportar/pdf?${qs.toString()}`);
      if (!res) return;
      const html = await res.text();
      if (!res.ok) throw new Error('Não foi possível gerar o PDF.');
      setPdfHtml(html);
    } catch (e) {
      setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível gerar o PDF.' });
    }
  }

  async function abrir(item: Item) {
    setFeedback(null); setConfirmarApagar(false);
    try {
      const data = await lerResposta<{ dados: Item }>(await fetchProtegido(`/api/v1/orcamentos/${item.id}`));
      setSeleccionado(data.dados); setEstado(data.dados.estado); setNotaInterna(data.dados.notaInterna ?? '');
    } catch { setFeedback({ ok: false, msg: 'Não foi possível abrir o pedido.' }); }
  }

  async function guardarEstado() {
    if (!seleccionado) return;
    setAGuardar(true);
    try {
      await lerResposta(await fetchProtegido(`/api/v1/orcamentos/${seleccionado.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estado, notaInterna }) }));
      setSeleccionado(null); await carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada }); setFeedback({ ok: true, msg: 'Pedido actualizado com sucesso.' });
    } catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível actualizar.' }); }
    finally { setAGuardar(false); }
  }

  async function apagar() {
    if (!seleccionado) return;
    setAApagar(true);
    try {
      await lerResposta(await fetchProtegido(`/api/v1/orcamentos/${seleccionado.id}`, { method: 'DELETE' }));
      setSeleccionado(null); setConfirmarApagar(false); await carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada }); setFeedback({ ok: true, msg: 'Pedido apagado com sucesso.' });
    } catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível apagar.' }); }
    finally { setAApagar(false); }
  }

  const temFiltros = !!filtroEstado || !!pesquisaAplicada;


  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[caixa]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Pedidos de orçamento</h1>
          <p className="mt-2 text-sm text-black/60">Pedidos recebidos pelo site.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportarCsv} disabled={items.length === 0} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/75 hover:bg-black/5 disabled:opacity-50">
            <Download className="h-4 w-4" aria-hidden="true" /> Exportar CSV
          </button>
          <button type="button" onClick={exportarPdf} disabled={items.length === 0} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50">
            <Download className="h-4 w-4" aria-hidden="true" /> Exportar PDF
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 rounded-sm border border-black/10 bg-white p-4 sm:grid-cols-[1fr_220px] sm:items-end">
        <div className="block">
          <label className="mb-1 block text-xs font-semibold text-black/55">Pesquisar</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" aria-hidden="true" />
            <input value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} placeholder="Nome, email ou referência" className="w-full rounded-sm border border-black/15 bg-amber-50/40 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-rose-600" />
            {pesquisa && <button type="button" onClick={() => { setPesquisa(''); setPesquisaAplicada(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Limpar pesquisa"><X className="h-4 w-4" /></button>}
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-black/55">Estado</span>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value as '' | Estado)} className="w-full cursor-pointer rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600">
            <option value="">Todos os estados</option>
            {ESTADOS.map((op) => <option key={op.valor} value={op.valor}>{op.label}</option>)}
          </select>
        </label>
      </div>

      {feedback && (
        <ModalAcao titulo={feedback.ok ? 'Acção concluída' : 'Não foi possível concluir'} descricao={feedback.ok ? 'A alteração foi guardada.' : 'Verifique a mensagem abaixo.'} icone={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setFeedback(null)}>
          <EstadoMensagem variante={feedback.ok ? 'sucesso' : 'erro'} titulo={feedback.ok ? 'Tudo certo' : 'Ocorreu um problema'} mensagem={feedback.msg} />
          <div className="mt-6 flex justify-end"><button type="button" onClick={() => setFeedback(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button></div>
        </ModalAcao>
      )}

      <div className="mt-6">
        <RevelacaoPainel pronto={!loading} variante="cartoes">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: () => void carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada }) }} />
          ) : items.length === 0 ? (
            <EstadoMensagem variante="info" titulo={temFiltros ? 'Sem resultados' : 'Sem pedidos'} mensagem={temFiltros ? 'Nenhum pedido corresponde aos filtros seleccionados.' : 'Quando chegar um pedido de orçamento, ele aparece aqui.'} layout="centro" acao={temFiltros ? { label: 'Limpar filtros', onClick: limparFiltros } : undefined} />
          ) : (
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => {
                  const estadoInfo: Record<Estado, { icon: typeof Inbox; cls: string; bg: string }> = {
                    NOVO: { icon: Inbox, cls: 'text-rose-700', bg: 'bg-rose-50' },
                    LIDO: { icon: Eye, cls: 'text-amber-700', bg: 'bg-amber-50' },
                    EM_TRATAMENTO: { icon: Clock, cls: 'text-sky-700', bg: 'bg-sky-50' },
                    RESPONDIDO: { icon: CheckCircle2, cls: 'text-emerald-700', bg: 'bg-emerald-50' },
                    ARQUIVADO: { icon: Archive, cls: 'text-stone-600', bg: 'bg-stone-100' },
                    SPAM: { icon: ShieldAlert, cls: 'text-purple-700', bg: 'bg-purple-50' },
                  };
                  const ei = estadoInfo[item.estado];
                  const Icone = ei.icon;
                  return (
                    <button key={item.id} type="button" onClick={() => void abrir(item)} className={`group flex cursor-pointer flex-col rounded-sm border p-4 text-left transition-shadow hover:shadow-md ${item.notaInterna?.trim() ? 'border-black/10 border-l-4 border-l-rose-300 bg-white' : 'border-black/10 bg-white'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ei.bg} ${ei.cls}`}>
                          <Icone className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-semibold ${ei.bg} ${ei.cls}`}>
                          {labelEstado(item.estado)}
                        </span>
                      </div>
                      <p className="mt-3 text-xs font-semibold tracking-widest text-black/35">{item.referencia}</p>
                      <h3 className="mt-1 text-base font-extrabold text-black">{item.nome}</h3>
                      <p className="mt-1 line-clamp-1 text-sm text-black/65">{nomeServico(item.servico)}</p>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/5 pt-3 text-xs text-black/45">
                        <span className="truncate">{dataPt(item.criadoEm)}</span>
                        <span className="shrink-0 font-semibold text-rose-700 group-hover:text-rose-800">Ver detalhes</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {cursor && (
                <div className="mt-4 text-center">
                  <button type="button" onClick={() => void carregar({ append: true, cursor, estado: filtroEstado, pesquisa: pesquisaAplicada })} disabled={aCarregarMais} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-black/75 hover:bg-black/5 disabled:opacity-60">
                    {aCarregarMais && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} {aCarregarMais ? 'A carregar...' : 'Carregar mais'}
                  </button>
                </div>
              )}
            </div>
          )}
        </RevelacaoPainel>
      </div>

      {seleccionado && (
        <ModalAcao titulo={`Pedido ${seleccionado.referencia}`} descricao="Detalhes do pedido de orçamento." icone={<Mail className="h-5 w-5" aria-hidden="true" />} onFechar={() => { setSeleccionado(null); setConfirmarApagar(false); }} largo>
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Nome</p><p className="mt-1 text-black">{seleccionado.nome}</p></div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-black/40">Email</p>
                <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(seleccionado.email)}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-rose-700 underline decoration-rose-300 underline-offset-2 hover:text-rose-800">{seleccionado.email}</a>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-black/40">Telefone</p>
                <button type="button" onClick={() => setTelefoneModal(seleccionado.telefone)} className="mt-1 cursor-pointer text-rose-700 underline decoration-rose-300 underline-offset-2 hover:text-rose-800">{seleccionado.telefone}</button>
              </div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Empresa</p><p className="mt-1 text-black">{seleccionado.empresa || 'Não indicada'}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Serviço</p><p className="mt-1 text-black">{nomeServico(seleccionado.servico)}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Prazo</p><p className="mt-1 text-black">{seleccionado.prazo || 'Não indicado'}</p></div>
            </div>
            <div><p className="text-xs font-semibold tracking-wide text-black/40">Descrição</p><p className="mt-1 whitespace-pre-wrap text-black/80">{seleccionado.descricao}</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Recebido</p><p className="mt-1 text-black/70">{dataPt(seleccionado.criadoEm)}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Actualizado</p><p className="mt-1 text-black/70">{dataPt(seleccionado.actualizadoEm)}</p></div>
            </div>

            <label className="block border-t border-black/10 pt-4">
              <span className="text-sm font-medium text-black/80">Estado</span>
              <select value={estado} onChange={(e) => setEstado(e.target.value as Estado)} className="mt-1 w-full cursor-pointer rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600">
                {ESTADOS.map((op) => <option key={op.valor} value={op.valor}>{op.label}</option>)}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-black/80">Nota interna</span>
              <textarea value={notaInterna} onChange={(e) => setNotaInterna(e.target.value)} rows={4} maxLength={2000} placeholder="Notas visíveis apenas para a equipa..." className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600" />
              <p className="mt-1 text-xs text-black/40">Só a equipa vê esta nota.</p>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {podeApagar ? (
                <button type="button" onClick={() => setConfirmarApagar(true)} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Apagar
                </button>
              ) : <span />}
              <div className="flex gap-3">
                <button type="button" onClick={() => setSeleccionado(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Fechar</button>
                <button type="button" onClick={() => void guardarEstado()} disabled={aGuardar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                  {aGuardar && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Guardar
                </button>
              </div>
            </div>
          </div>
        </ModalAcao>
      )}

      {confirmarApagar && seleccionado && (
        <ModalAcao titulo="Apagar pedido" descricao="Esta acção não pode ser anulada." icone={<Trash2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setConfirmarApagar(false)}>
          <p className="text-sm text-black/70">Confirmas a remoção do pedido <span className="font-semibold text-black">{seleccionado.referencia}</span> de {seleccionado.nome}?</p>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={() => setConfirmarApagar(false)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
            <button type="button" onClick={() => void apagar()} disabled={aApagar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
              {aApagar && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} {aApagar ? 'A apagar...' : 'Apagar pedido'}
            </button>
          </div>
        </ModalAcao>
      )}

      {csvLinhas && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:px-4" role="dialog" aria-modal="true" aria-label="Pré-visualização do CSV" onClick={(e) => { if (e.target === e.currentTarget) setCsvLinhas(null); }}>
          <div className="flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-2xl border border-black/10 bg-white shadow-xl sm:max-w-6xl sm:rounded-sm">
            <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4">
              <div>
                <p className="text-base font-semibold text-black">Pré-visualização do CSV</p>
                <p className="mt-1 text-sm text-black/60">Confirme os dados. Se fechar sem guardar, nada é guardado.</p>
              </div>
              <button type="button" onClick={() => setCsvLinhas(null)} className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-amber-50 p-3 sm:p-5">
              <div className="overflow-auto rounded-sm border border-black/10 bg-white">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-amber-50 text-black/70">
                    <tr>{csvLinhas[0]?.map((h) => <th key={h} className="whitespace-nowrap border-b border-black/10 px-3 py-2 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {csvLinhas.slice(1).map((linha, i) => (
                      <tr key={i} className="border-b border-black/5 last:border-0">
                        {linha.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-2 text-black/75">{c || <span className="text-black/30">—</span>}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-black/10 px-5 py-4">
              <button type="button" onClick={() => setCsvLinhas(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Fechar</button>
              <button type="button" onClick={guardarCsv} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
                <Download className="h-4 w-4" aria-hidden="true" /> Guardar CSV
              </button>
            </div>
          </div>
        </div>
      )}

      {telefoneModal && (() => {
        const tel = telefoneModal.replace(/[^\d+]/g, '');
        const wa = tel.replace(/^\+/, '');
        return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true" aria-label="Contactar" onClick={(e) => { if (e.target === e.currentTarget) setTelefoneModal(null); }}>
            <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl sm:rounded-sm">
              <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-black">Contactar cliente</p>
                  <p className="mt-1 text-sm text-black/60">{telefoneModal}</p>
                </div>
                <button type="button" onClick={() => setTelefoneModal(null)} className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-3 p-5">
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">Contactar no WhatsApp</a>
                <a href={`tel:${tel}`} className="inline-flex items-center justify-center rounded-full border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-black/80 hover:bg-black/5">Ligar</a>
              </div>
            </div>
          </div>
        );
      })()}

      {pdfHtml && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:px-4" role="dialog" aria-modal="true" aria-label="Pré-visualização do PDF" onClick={(e) => { if (e.target === e.currentTarget) setPdfHtml(null); }}>
          <div className="flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-2xl border border-black/10 bg-white shadow-xl sm:max-w-5xl sm:rounded-sm">
            <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4">
              <div>
                <p className="text-base font-semibold text-black">Pré-visualização do relatório</p>
                <p className="mt-1 text-sm text-black/60">Confirme o documento e guarde no dispositivo se quiser. Se fechar sem guardar, nada é guardado.</p>
              </div>
              <button type="button" onClick={() => setPdfHtml(null)} className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-stone-100 p-3 sm:p-5">
              <iframe ref={pdfFrameRef} srcDoc={pdfHtml} title="Relatório de orçamentos" className="mx-auto block h-[70vh] w-full max-w-4xl rounded-sm border border-black/10 bg-white" />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-black/10 px-5 py-4">
              <button type="button" onClick={() => setPdfHtml(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Fechar</button>
              <button type="button" onClick={() => { const w = pdfFrameRef.current?.contentWindow; if (w) w.print(); }} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
                <Printer className="h-4 w-4" aria-hidden="true" /> Guardar / Imprimir PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
