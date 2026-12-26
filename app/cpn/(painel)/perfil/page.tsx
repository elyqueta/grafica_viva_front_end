'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { usePainelAuth } from '../../lib/PainelAuthContext';

type Sessao = { id: string; createdAt: string; updatedAt: string; expiresAt: string; ipAddress?: string | null; userAgent?: string | null; token: string };
type User = { id: string; name: string; email: string; role?: string };

function dataPt(v?: string) {
  if (!v) return '';
  return new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));
}

export default function PerfilPage() {
  const { fetchProtegido } = usePainelAuth();
  const [user, setUser] = useState<User | null>(null);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [tokenActual, setTokenActual] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [actual, setActual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [mostrarActual, setMostrarActual] = useState(false);
  const [mostrarNova, setMostrarNova] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [aGuardar, setAGuardar] = useState(false);
  const [aTerminar, setATerminar] = useState(false);

  async function carregar() {
    setLoading(true); setErro(null);
    try {
      const [sRes, lRes] = await Promise.all([
        fetchProtegido('/api/auth/get-session'),
        fetchProtegido('/api/auth/list-sessions'),
      ]);
      if (!sRes || !lRes) return;
      const sData = await sRes.json();
      const lData = await lRes.json();
      setUser(sData?.user ?? null);
      setTokenActual(sData?.session?.token ?? null);
      setSessoes(Array.isArray(lData) ? lData : []);
    } catch { setErro('Não foi possível carregar os dados da conta.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void carregar(); }, []);

  async function mudarPalavraPasse(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (nova.length < 8) { setFeedback({ ok: false, msg: 'A nova palavra-passe deve ter pelo menos 8 caracteres.' }); return; }
    if (nova !== confirmar) { setFeedback({ ok: false, msg: 'A confirmação não coincide com a nova palavra-passe.' }); return; }
    setAGuardar(true);
    try {
      const res = await fetch('/api/auth/change-password', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: actual, newPassword: nova, revokeOtherSessions: true }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFeedback({ ok: false, msg: data?.message || 'Não foi possível alterar a palavra-passe.' }); return; }
      setActual(''); setNova(''); setConfirmar('');
      setFeedback({ ok: true, msg: 'Palavra-passe alterada com sucesso. As outras sessões foram terminadas.' });
      await carregar();
    } catch { setFeedback({ ok: false, msg: 'Não foi possível ligar ao servidor.' }); }
    finally { setAGuardar(false); }
  }

  async function terminarOutras() {
    setATerminar(true); setFeedback(null);
    try {
      const res = await fetch('/api/auth/revoke-other-sessions', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (!res.ok) { setFeedback({ ok: false, msg: 'Não foi possível terminar as outras sessões.' }); return; }
      setFeedback({ ok: true, msg: 'As outras sessões foram terminadas.' });
      await carregar();
    } catch { setFeedback({ ok: false, msg: 'Não foi possível ligar ao servidor.' }); }
    finally { setATerminar(false); }
  }

  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-black/40">[perfil]</p>
      <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">A minha conta</h1>
      <p className="mt-2 text-sm text-black/60">Gerir palavra-passe e sessões activas.</p>

      {feedback && (
        <ModalAcao titulo={feedback.ok ? 'Acção concluída' : 'Não foi possível concluir'} descricao={feedback.ok ? 'A alteração foi guardada.' : 'Verifique a mensagem abaixo.'} icone={<ShieldCheck className="h-5 w-5" aria-hidden="true" />} onFechar={() => setFeedback(null)}>
          <EstadoMensagem variante={feedback.ok ? 'sucesso' : 'erro'} titulo={feedback.ok ? 'Tudo certo' : 'Ocorreu um problema'} mensagem={feedback.msg} />
          <div className="mt-6 flex justify-end"><button type="button" onClick={() => setFeedback(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button></div>
        </ModalAcao>
      )}

      <div className="mt-8">
        <RevelacaoPainel pronto={!loading} variante="lista">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: carregar }} />
          ) : (
            <div className="space-y-6">
              <div className="rounded-sm border border-black/10 bg-white p-5">
                <p className="text-xs font-semibold tracking-widest text-black/40">[conta]</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm">
                  <div><p className="text-xs font-semibold tracking-wide text-black/40">Nome</p><p className="mt-1 text-black">{user?.name ?? ''}</p></div>
                  <div><p className="text-xs font-semibold tracking-wide text-black/40">Email</p><p className="mt-1 text-black">{user?.email ?? ''}</p></div>
                  <div><p className="text-xs font-semibold tracking-wide text-black/40">Papel</p><p className="mt-1 text-black">{user?.role === 'ADMIN' ? 'Administrador' : 'Editor'}</p></div>
                </div>
              </div>

              <div className="max-w-lg rounded-sm border border-black/10 bg-white p-5">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  <p className="text-sm font-semibold text-black">Alterar palavra-passe</p>
                </div>
                <form onSubmit={mudarPalavraPasse} className="mt-4 grid gap-4">
                  <label className="block">
                    <span className="text-sm font-medium text-black/80">Palavra-passe actual</span>
                    <div className="relative mt-1">
                      <input type={mostrarActual ? 'text' : 'password'} required value={actual} onChange={(e) => setActual(e.target.value)} className="w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 pr-10 text-sm outline-none focus:border-rose-600" />
                      <button type="button" onClick={() => setMostrarActual((v) => !v)} className="absolute inset-y-0 right-0 inline-flex w-10 cursor-pointer items-center justify-center text-black/45 hover:text-black" aria-label={mostrarActual ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>
                        {mostrarActual ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-black/80">Nova palavra-passe</span>
                    <div className="relative mt-1">
                      <input type={mostrarNova ? 'text' : 'password'} required minLength={8} value={nova} onChange={(e) => setNova(e.target.value)} className="w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 pr-10 text-sm outline-none focus:border-rose-600" />
                      <button type="button" onClick={() => setMostrarNova((v) => !v)} className="absolute inset-y-0 right-0 inline-flex w-10 cursor-pointer items-center justify-center text-black/45 hover:text-black" aria-label={mostrarNova ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>
                        {mostrarNova ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-black/80">Confirmar nova palavra-passe</span>
                    <div className="relative mt-1">
                      <input type={mostrarConfirmar ? 'text' : 'password'} required minLength={8} value={confirmar} onChange={(e) => setConfirmar(e.target.value)} className="w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 pr-10 text-sm outline-none focus:border-rose-600" />
                      <button type="button" onClick={() => setMostrarConfirmar((v) => !v)} className="absolute inset-y-0 right-0 inline-flex w-10 cursor-pointer items-center justify-center text-black/45 hover:text-black" aria-label={mostrarConfirmar ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>
                        {mostrarConfirmar ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </label>
                  <div><button type="submit" disabled={aGuardar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{aGuardar ? 'A guardar...' : 'Alterar palavra-passe'}</button></div>
                </form>
              </div>

              <div className="rounded-sm border border-black/10 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-black">Sessões activas</p>
                    <p className="mt-1 text-xs text-black/55">Termine as outras sessões se suspeitar de acesso indevido.</p>
                  </div>
                  <button type="button" onClick={() => void terminarOutras()} disabled={aTerminar} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-sm font-medium text-black/75 hover:bg-black/5 disabled:opacity-60">
                    {aTerminar ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
                    Terminar outras sessões
                  </button>
                </div>
                <ul className="mt-4 divide-y divide-black/5">
                  {sessoes.map((s) => {
                    const actualSessao = tokenActual && s.token === tokenActual;
                    return (
                      <li key={s.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-black">{actualSessao ? 'Esta sessão' : 'Sessão activa'}</p>
                          <p className="truncate text-xs text-black/50">{s.ipAddress || 'IP indisponível'} · {s.userAgent ? s.userAgent.slice(0, 80) : 'Dispositivo desconhecido'}</p>
                        </div>
                        <p className="text-xs text-black/45">Actualizada {dataPt(s.updatedAt)}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </RevelacaoPainel>
      </div>
    </div>
  );
}
