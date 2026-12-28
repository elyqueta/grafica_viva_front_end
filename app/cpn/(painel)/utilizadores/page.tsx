'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronDown, Loader2, Pencil, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { ModalUtilizador, type Utilizador } from '../../components/ModalUtilizador';
/* feedback de sucesso/erro mostrado em modal, conforme pedido do utilizador */
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';
import { iniciais } from '../../lib/iniciais';

type RespostaLista = {
  dados: Utilizador[];
  meta: { total: number; administradores: number; editores: number };
};

type Feedback = { variante: 'sucesso' | 'erro'; mensagem: string };

export default function UtilizadoresPage() {
  const router = useRouter();
  const { fetchProtegido } = usePainelAuth();
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([]);
  const [meta, setMeta] = useState<RespostaLista['meta'] | null>(null);
  const [sessaoActualId, setSessaoActualId] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [semPermissao, setSemPermissao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [modal, setModal] = useState<'criar' | Utilizador | null>(null);
  const [confirmar, setConfirmar] = useState<Utilizador | null>(null);
  const [accaoId, setAccaoId] = useState<string | null>(null);
  const [aApagar, setAApagar] = useState(false);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);

  const carregar = useCallback(
    async (silencioso = false) => {
      if (!silencioso) setCarregando(true);
      setErro(null);
      try {
        const [lista, sessao] = await Promise.all([
          lerResposta<RespostaLista>(await fetchProtegido('/api/v1/utilizadores')),
          lerResposta<{ user?: { id?: string } }>(await fetchProtegido('/api/auth/get-session')),
        ]);
        setUtilizadores(lista.dados);
        setMeta(lista.meta);
        setSessaoActualId(sessao.user?.id ?? null);
        setSemPermissao(false);
      } catch (err) {
        if (err && typeof err === 'object' && 'status' in err && err.status === 403) {
          setSemPermissao(true);
        } else if (!silencioso) {
          setErro('Não foi possível carregar os utilizadores.');
        }
      } finally {
        if (!silencioso) setCarregando(false);
      }
    },
    [fetchProtegido],
  );

  useEffect(() => { void carregar(); }, [carregar]);

  async function alterarPapel(alvo: Utilizador, papel: 'ADMIN' | 'EDITOR') {
    setAccaoId(alvo.id);
    setFeedback(null);
    try {
      await lerResposta(
        await fetchProtegido(`/api/v1/utilizadores/${alvo.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ papel }),
        }),
      );
      await carregar(true);
      setFeedback({
        variante: 'sucesso',
        mensagem: papel === 'ADMIN' ? `${alvo.nome} é agora administrador.` : `${alvo.nome} é agora editor.`,
      });
    } catch (err) {
      setFeedback({
        variante: 'erro',
        mensagem: err instanceof Error ? err.message : 'Não foi possível alterar o papel.',
      });
    } finally {
      setAccaoId(null);
    }
  }

  async function alterarPublicacao(alvo: Utilizador, podePublicar: boolean) {
    setAccaoId(alvo.id);
    setFeedback(null);
    try {
      await lerResposta(
        await fetchProtegido(`/api/v1/utilizadores/${alvo.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ podePublicar }),
        }),
      );
      await carregar(true);
      setFeedback({
        variante: 'sucesso',
        mensagem: podePublicar ? `${alvo.nome} já pode publicar.` : `${alvo.nome} já não pode publicar.`,
      });
    } catch (err) {
      setFeedback({
        variante: 'erro',
        mensagem: err instanceof Error ? err.message : 'Não foi possível alterar a permissão de publicação.',
      });
    } finally {
      setAccaoId(null);
    }
  }

  async function apagar() {
    if (!confirmar) return;
    setAApagar(true);
    setFeedback(null);
    try {
      await lerResposta(await fetchProtegido(`/api/v1/utilizadores/${confirmar.id}`, { method: 'DELETE' }));
      const nome = confirmar.nome;
      setConfirmar(null);
      await carregar(true);
      setFeedback({ variante: 'sucesso', mensagem: `${nome} foi removido da equipa.` });
    } catch (err) {
      setFeedback({
        variante: 'erro',
        mensagem: err instanceof Error ? err.message : 'Não foi possível apagar o utilizador.',
      });
      setConfirmar(null);
    } finally {
      setAApagar(false);
    }
  }

  if (semPermissao) {
    return (
      <div>
        <p className="text-xs font-semibold tracking-widest text-black/40">[equipa]</p>
        <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Utilizadores</h1>
        <div className="mt-8">
          <EstadoMensagem
            variante="aviso"
            titulo="Sem permissão"
            mensagem="Apenas administradores podem gerir utilizadores."
            layout="centro"
            acao={{ label: 'Voltar ao início', onClick: () => router.push('/cpn') }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[equipa]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Utilizadores</h1>
          <p className="mt-2 text-sm text-black/60">Administra e promove a equipa do painel.</p>
        </div>
        <button
          type="button"
          onClick={() => setModal('criar')}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 sm:self-auto"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Novo utilizador
        </button>
      </div>

      {meta && (
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-sm border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-black/70">
            Total: {meta.total}
          </span>
          <span className="rounded-sm border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-black/70">
            Administradores: {meta.administradores}
          </span>
          <span className="rounded-sm border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-black/70">
            Editores: {meta.editores}
          </span>
        </div>
      )}

      {feedback && (
        <ModalAcao
          titulo={feedback.variante === 'sucesso' ? 'Acção concluída' : 'Não foi possível concluir'}
          descricao={feedback.variante === 'sucesso' ? 'A alteração foi guardada com sucesso.' : 'Verifique a mensagem abaixo.'}
          icone={
            feedback.variante === 'sucesso'
              ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              : <Users className="h-5 w-5" aria-hidden="true" />
          }
          onFechar={() => setFeedback(null)}
        >
          <EstadoMensagem
            variante={feedback.variante}
            titulo={feedback.variante === 'sucesso' ? 'Tudo certo' : 'Ocorreu um problema'}
            mensagem={feedback.mensagem}
          />
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
            >
              Fechar
            </button>
          </div>
        </ModalAcao>
      )}

      <div className="mt-8">
        <RevelacaoPainel pronto={!carregando} variante="lista">
          {erro ? (
            <EstadoMensagem
              variante="erro"
              titulo="Erro ao carregar"
              mensagem={erro}
              layout="centro"
              acao={{ label: 'Tentar novamente', onClick: () => void carregar() }}
            />
          ) : utilizadores.length === 0 ? (
            <EstadoMensagem variante="info" titulo="Sem utilizadores" mensagem="Ainda não há utilizadores registados." layout="centro" />
          ) : (
            <ul className="rounded-sm border border-black/10 bg-white">
              {utilizadores.map((u) => {
                const souEu = u.id === sessaoActualId;
                const ocupado = accaoId === u.id;
                const expandido = expandidoId === u.id;
                return (
                  <li key={u.id} className="border-b border-black/5 last:border-0">
                    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => setExpandidoId((actual) => (actual === u.id ? null : u.id))}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 text-left sm:w-auto sm:cursor-default"
                        aria-expanded={expandido}
                        aria-controls={`acoes-${u.id}`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-600/10 text-xs font-bold text-rose-600" aria-hidden="true">
                          {iniciais(u.nome)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-black">{u.nome}</p>
                            <span
                              className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${u.papel === 'ADMIN' ? 'bg-rose-600 text-white' : 'bg-black/5 text-black/60'}`}
                            >
                              {u.papel === 'ADMIN' ? 'Admin' : 'Editor'}
                            </span>
                            {souEu && (
                              <span className="rounded-sm border border-black/10 px-2 py-0.5 text-[10px] font-semibold text-black/50">Tu</span>
                            )}
                            {u.protegido && (
                              <span className="rounded-sm border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Principal</span>
                            )}
                          </div>
                          <p className="truncate text-xs text-black/50">{u.email}</p>
                        </div>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-black/35 transition-transform sm:hidden ${expandido ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>

                      <div
                        id={`acoes-${u.id}`}
                        className={`${expandido ? 'flex' : 'hidden'} flex-wrap items-center gap-2 sm:flex`}
                      >
                        {!souEu && !u.protegido && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => void alterarPapel(u, u.papel === 'EDITOR' ? 'ADMIN' : 'EDITOR')}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-black/10 px-3 py-2 text-xs font-semibold text-black/70 hover:border-rose-600/40 hover:text-rose-600 disabled:opacity-60"
                          >
                            {ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                            {u.papel === 'EDITOR' ? 'Promover a admin' : 'Tornar editor'}
                          </button>
                        )}
                        {!souEu && u.papel === 'EDITOR' && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => void alterarPublicacao(u, !u.podePublicar)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold disabled:opacity-60 ${u.podePublicar ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-black/10 text-black/60 hover:border-rose-600/40 hover:text-rose-600'}`}
                          >
                            {u.podePublicar ? 'Pode publicar' : 'Sem permissão para publicar'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setModal(u)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-black/10 px-3 py-2 text-xs font-semibold text-black/70 hover:border-rose-600/40 hover:text-rose-600"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </button>
                        {!souEu && !u.protegido && (
                          <button
                            type="button"
                            onClick={() => setConfirmar(u)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Apagar
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </RevelacaoPainel>
      </div>

      {modal && (
        <ModalUtilizador
          utilizador={modal === 'criar' ? null : modal}
          onFechar={() => setModal(null)}
          onGuardado={async (mensagem) => {
            setModal(null);
            await carregar(true);
            setFeedback({ variante: 'sucesso', mensagem });
          }}
        />
      )}

      {confirmar && (
        <ModalAcao
          titulo="Apagar utilizador"
          descricao="Esta acção não pode ser anulada."
          icone={<Users className="h-5 w-5" aria-hidden="true" />}
          onFechar={() => setConfirmar(null)}
        >
          <p className="text-sm text-black/70">
            Confirmas a remoção de <span className="font-semibold text-black">{confirmar.nome}</span> ({confirmar.email}) da equipa?
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setConfirmar(null)}
              className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void apagar()}
              disabled={aApagar}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
            >
              {aApagar && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {aApagar ? 'A apagar...' : 'Apagar utilizador'}
            </button>
          </div>
        </ModalAcao>
      )}
    </div>
  );
}
