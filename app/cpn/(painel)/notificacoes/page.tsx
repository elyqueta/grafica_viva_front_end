'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, BellRing, Check, CheckCheck, Loader2, Mail } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';

type Notificacao = {
  id: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  url?: string | null;
  actorNome?: string | null;
  lida: boolean;
  orcamentoId: string | null;
  criadoEm: string;
};

function dataPt(v: string) {
  return new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export default function NotificacoesPage() {
  const [items, setItems] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [pushEstado, setPushEstado] = useState<'desconhecido' | 'sem-suporte' | 'bloqueado' | 'inactivo' | 'activo' | 'a-activar'>('desconhecido');
  const [feedback, setFeedback] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    setErro(null);
    try {
      const res = await fetch('/api/v1/notificacoes', { credentials: 'include', cache: 'no-store' });
      if (!res.ok) throw new Error('erro');
      const data = await res.json();
      setItems(data.dados ?? []);
    } catch {
      setErro('Não foi possível carregar as notificações.');
    } finally {
      setLoading(false);
    }
  }

  async function verificarPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushEstado('sem-suporte');
      return;
    }
    if (Notification.permission === 'denied') {
      setPushEstado('bloqueado');
      return;
    }
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    setPushEstado(sub ? 'activo' : 'inactivo');
  }

  useEffect(() => { void carregar(); void verificarPush(); }, []);

  async function activarPush() {
    setPushEstado('a-activar');
    setFeedback(null);
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setPushEstado('sem-suporte');
        return;
      }
      const permissao = await Notification.requestPermission();
      if (permissao !== 'granted') {
        setPushEstado(permissao === 'denied' ? 'bloqueado' : 'inactivo');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      const keyRes = await fetch('/api/v1/notificacoes/push/public-key', { credentials: 'include', cache: 'no-store' });
      if (!keyRes.ok) throw new Error('Chave push indisponível.');
      const keyData = await keyRes.json();
      const publicKey = keyData?.dados?.publicKey;
      if (!publicKey) throw new Error('Chave push indisponível.');

      const existente = await reg.pushManager.getSubscription();
      const sub = existente ?? await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const json = sub.toJSON();
      const res = await fetch('/api/v1/notificacoes/push/subscrever', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: json.keys?.p256dh, auth: json.keys?.auth } }),
      });
      if (!res.ok) throw new Error('Não foi possível guardar a subscrição.');
      setPushEstado('activo');
      setFeedback('Notificações push activadas neste dispositivo.');
    } catch (e) {
      setPushEstado('inactivo');
      setFeedback(e instanceof Error ? e.message : 'Não foi possível activar as notificações.');
    }
  }

  async function desactivarPush() {
    setFeedback(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await fetch('/api/v1/notificacoes/push/subscrever', {
          method: 'DELETE',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => undefined);
        await sub.unsubscribe();
      }
      setPushEstado('inactivo');
      setFeedback('Notificações push desactivadas neste dispositivo.');
    } catch {
      setFeedback('Não foi possível desactivar as notificações.');
    }
  }

  async function marcarLida(id: string) {
    await fetch(`/api/v1/notificacoes/${id}/lida`, { method: 'PATCH', credentials: 'include' }).catch(() => undefined);
    setItems((prev) => prev.map((n) => n.id === id ? { ...n, lida: true } : n));
  }

  async function marcarTodas() {
    await fetch('/api/v1/notificacoes/lidas', { method: 'PATCH', credentials: 'include' }).catch(() => undefined);
    setItems((prev) => prev.map((n) => ({ ...n, lida: true })));
  }

  const naoLidas = items.filter((n) => !n.lida).length;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[caixa]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Notificações</h1>
          <p className="mt-2 text-sm text-black/60">Avisos sobre novos pedidos de orçamento e actividade importante.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {naoLidas > 0 && (
            <button type="button" onClick={() => void marcarTodas()} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">
              <CheckCheck className="h-4 w-4" /> Marcar todas como lidas
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-sm border border-black/10 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-600/10 text-rose-600">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-black">Notificações push</p>
              <p className="mt-1 text-sm text-black/60">
                {pushEstado === 'activo' && 'As notificações push estão activas neste dispositivo.'}
                {pushEstado === 'inactivo' && 'Receba um aviso no dispositivo quando chegar um novo pedido de orçamento.'}
                {pushEstado === 'a-activar' && 'A activar notificações...'}
                {pushEstado === 'bloqueado' && 'As notificações foram bloqueadas no navegador. Permita-as nas definições do site.'}
                {pushEstado === 'sem-suporte' && 'Este navegador/dispositivo não suporta notificações push.'}
                {pushEstado === 'desconhecido' && 'A verificar estado das notificações...'}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            {pushEstado === 'activo' ? (
              <button type="button" onClick={() => void desactivarPush()} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Desactivar</button>
            ) : (
              <button type="button" onClick={() => void activarPush()} disabled={pushEstado === 'a-activar' || pushEstado === 'sem-suporte' || pushEstado === 'bloqueado'} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                {pushEstado === 'a-activar' && <Loader2 className="h-4 w-4 animate-spin" />}
                Activar notificações
              </button>
            )}
          </div>
        </div>
        {feedback && <p className="mt-3 text-sm text-black/65">{feedback}</p>}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-sm border border-black/10 bg-white" />)}</div>
        ) : erro ? (
          <EstadoMensagem variante="erro" titulo="Não foi possível carregar" mensagem={erro} acao={{ label: 'Tentar novamente', onClick: () => void carregar() }} layout="centro" />
        ) : items.length === 0 ? (
          <EstadoMensagem variante="info" titulo="Sem notificações" mensagem="Quando chegar um novo pedido de orçamento, ele aparece aqui." layout="centro" />
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div key={n.id} className={`flex gap-4 rounded-sm border p-4 ${n.lida ? 'border-black/10 bg-white' : 'border-rose-200/60 bg-white'}`}>
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${n.lida ? 'bg-black/5 text-black/45' : 'bg-rose-600/10 text-rose-600'}`}>
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className={`text-sm font-semibold ${n.lida ? 'text-black/75' : 'text-black'}`}>{n.titulo}</p>
                      <p className="mt-1 text-sm text-black/65">{n.mensagem}</p>
                    </div>
                    {!n.lida && (
                      <button type="button" onClick={() => void marcarLida(n.id)} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-black/60 hover:bg-black/5">
                        <Check className="h-3.5 w-3.5" /> Lida
                      </button>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-black/45">
                    <span>{dataPt(n.criadoEm)}</span>
                    {n.url ? (
                      <Link href={n.url} className="font-semibold text-rose-700 hover:text-rose-800">Abrir conteúdo</Link>
                    ) : n.orcamentoId ? (
                      <Link href="/cpn/orcamentos" className="font-semibold text-rose-700 hover:text-rose-800">Ver orçamentos</Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
