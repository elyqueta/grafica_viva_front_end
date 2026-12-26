'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronRight, Download, Loader2, Mail, Search, Trash2, X } from 'lucide-react';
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

function csvEscape(v: string) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function OrcamentosPage() {
  const { fetchProtegido, papel } = usePainelAuth();
  const router = useRouter();
  const eEditor = papel === 'EDITOR';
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
    if (eEditor) return;
    void carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada });
  }, [filtroEstado, pesquisaAplicada, eEditor]);

  function aplicarPesquisa(e: React.FormEvent) {
    e.preventDefault();
    setPesquisaAplicada(pesquisa);
  }

  function limparFiltros() {
    setPesquisa(''); setPesquisaAplicada(''); setFiltroEstado('');
  }

  function exportarCsv() {
    const linhas = [
      ['Referência', 'Nome', 'Email', 'Telefone', 'Empresa', 'Serviço', 'Estado', 'Prazo', 'Recebido', 'Descrição', 'Nota interna'],
      ...items.map((i) => [i.referencia, i.nome, i.email, i.telefone, i.empresa ?? '', i.servico, labelEstado(i.estado), i.prazo ?? '', dataPt(i.criadoEm), i.descricao, i.notaInterna ?? '']),
    ];
    const csv = linhas.map((l) => l.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `orcamentos-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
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

  if (eEditor) {
    return (
      <div>
        <p className="text-xs font-semibold tracking-widest text-black/40">[caixa]</p>
        <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Pedidos de orçamento</h1>
        <div className="mt-8">
          <EstadoMensagem
            variante="aviso"
            titulo="Sem permissão"
            mensagem="Apenas administradores podem gerir orçamentos."
            layout="centro"
            acao={{ label: 'Voltar ao início', onClick: () => router.push('/cpn') }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[caixa]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Pedidos de orçamento</h1>
          <p className="mt-2 text-sm text-black/60">Pedidos recebidos pelo site.</p>
        </div>
        <button type="button" onClick={exportarCsv} disabled={items.length === 0} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/75 hover:bg-black/5 disabled:opacity-50">
          <Download className="h-4 w-4" aria-hidden="true" /> Exportar CSV
        </button>
      </div>

      <div className="mt-6 grid gap-3 rounded-sm border border-black/10 bg-white p-4 sm:grid-cols-[1fr_220px_auto] sm:items-end">
        <form onSubmit={aplicarPesquisa} className="block">
          <label className="mb-1 block text-xs font-semibold text-black/55">Pesquisar</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" aria-hidden="true" />
            <input value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} placeholder="Nome, email ou referência" className="w-full rounded-sm border border-black/15 bg-amber-50/40 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-rose-600" />
          </div>
        </form>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-black/55">Estado</span>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value as '' | Estado)} className="w-full cursor-pointer rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600">
            <option value="">Todos os estados</option>
            {ESTADOS.map((op) => <option key={op.valor} value={op.valor}>{op.label}</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={aplicarPesquisa} className="cursor-pointer rounded-full bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Pesquisar</button>
          {temFiltros && <button type="button" onClick={limparFiltros} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5"><X className="h-4 w-4" aria-hidden="true" /> Limpar</button>}
        </div>
      </div>

      {feedback && (
        <ModalAcao titulo={feedback.ok ? 'Acção concluída' : 'Não foi possível concluir'} descricao={feedback.ok ? 'A alteração foi guardada.' : 'Verifique a mensagem abaixo.'} icone={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setFeedback(null)}>
          <EstadoMensagem variante={feedback.ok ? 'sucesso' : 'erro'} titulo={feedback.ok ? 'Tudo certo' : 'Ocorreu um problema'} mensagem={feedback.msg} />
          <div className="mt-6 flex justify-end"><button type="button" onClick={() => setFeedback(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button></div>
        </ModalAcao>
      )}

      <div className="mt-6">
        <RevelacaoPainel pronto={!loading} variante="tabela">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: () => void carregar({ estado: filtroEstado, pesquisa: pesquisaAplicada }) }} />
          ) : items.length === 0 ? (
            <EstadoMensagem variante="info" titulo={temFiltros ? 'Sem resultados' : 'Sem pedidos'} mensagem={temFiltros ? 'Nenhum pedido corresponde aos filtros seleccionados.' : 'Quando chegar um pedido de orçamento, ele aparece aqui.'} layout="centro" acao={temFiltros ? { label: 'Limpar filtros', onClick: limparFiltros } : undefined} />
          ) : (
            <div className="max-w-full overflow-x-auto rounded-sm border border-black/10 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-black/10 bg-amber-50/60 text-black/60">
                  <tr><th className="whitespace-nowrap px-4 py-3 font-semibold">Referência</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Nome</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Serviço</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Estado</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Recebido</th><th className="px-4 py-3"></th></tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} onClick={() => void abrir(item)} className="cursor-pointer border-b border-black/5 last:border-0 hover:bg-amber-50/40">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-black">{item.referencia}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-black/70">{item.nome}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-black/70">{item.servico}</td>
                      <td className="whitespace-nowrap px-4 py-3"><span className="rounded-sm bg-black/5 px-2 py-1 text-xs font-semibold text-black/70">{labelEstado(item.estado)}</span></td>
                      <td className="whitespace-nowrap px-4 py-3 text-black/55">{dataPt(item.criadoEm)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                          Ver <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {cursor && (
                <div className="border-t border-black/10 p-4 text-center">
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
        <ModalAcao titulo={`Pedido ${seleccionado.referencia}`} descricao="Detalhes do pedido de orçamento." icone={<Mail className="h-5 w-5" aria-hidden="true" />} onFechar={() => { setSeleccionado(null); setConfirmarApagar(false); }}>
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Nome</p><p className="mt-1 text-black">{seleccionado.nome}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Email</p><p className="mt-1 text-black">{seleccionado.email}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Telefone</p><p className="mt-1 text-black">{seleccionado.telefone}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Empresa</p><p className="mt-1 text-black">{seleccionado.empresa || 'Não indicada'}</p></div>
              <div><p className="text-xs font-semibold tracking-wide text-black/40">Serviço</p><p className="mt-1 text-black">{seleccionado.servico}</p></div>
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
              <button type="button" onClick={() => setConfirmarApagar(true)} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50">
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Apagar
              </button>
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
    </div>
  );
}
