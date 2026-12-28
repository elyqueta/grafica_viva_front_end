'use client';

import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';

const STORAGE_KEY = 'gv-notificacoes-site';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export default function ModalNotificacoesSite() {
  const [aberto, setAberto] = useState(false);
  const [aActivar, setAActivar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [obrigado, setObrigado] = useState(false);

  useEffect(() => {
    try {
      if (window.self !== window.top) return; // não mostrar dentro do editor/iframe
      const params = new URLSearchParams(window.location.search);
      if (params.get('editar') === '1') return;
      const escolha = localStorage.getItem(STORAGE_KEY);
      if (escolha) return;
    } catch {
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied') return;
    const t = window.setTimeout(() => setAberto(true), 1800);
    return () => window.clearTimeout(t);
  }, []);

  async function aceitar() {
    setAActivar(true);
    setErro(null);
    try {
      if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error('Este navegador não suporta notificações push.');
      }
      const permissao = await Notification.requestPermission();
      if (permissao !== 'granted') {
        localStorage.setItem(STORAGE_KEY, permissao === 'denied' ? 'denied' : 'dismissed');
        setAberto(false);
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      const keyRes = await fetch('/api/v1/notificacoes/push/public-key', { cache: 'no-store' });
      if (!keyRes.ok) throw new Error('Não foi possível activar as notificações.');
      const keyData = await keyRes.json();
      const publicKey = keyData?.dados?.publicKey;
      if (!publicKey) throw new Error('Chave de notificações indisponível.');

      const existente = await reg.pushManager.getSubscription();
      const sub = existente ?? await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const json = sub.toJSON();
      const res = await fetch('/api/v1/notificacoes/push/subscrever', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: json.keys?.p256dh, auth: json.keys?.auth } }),
      });
      if (!res.ok) throw new Error('Não foi possível guardar a subscrição.');

      localStorage.setItem(STORAGE_KEY, 'granted');
      setAberto(false);
      setObrigado(true);
      window.setTimeout(() => setObrigado(false), 3500);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível activar as notificações.');
    } finally {
      setAActivar(false);
    }
  }

  function negar() {
    try { localStorage.setItem(STORAGE_KEY, 'dismissed'); } catch {}
    setAberto(false);
  }

  if (obrigado) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[500] flex justify-center px-4">
        <div className="pointer-events-auto rounded-full bg-black px-5 py-3 text-sm font-medium text-white shadow-2xl">
          Muito obrigado!
        </div>
      </div>
    );
  }

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="Notificações">
      <div className="w-full max-w-md rounded-sm border border-black/10 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <BellRing className="h-6 w-6" aria-hidden="true" />
          </div>
          <button type="button" onClick={negar} className="cursor-pointer rounded-full p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Fechar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-xs font-semibold tracking-widest text-black/40">[notificações]</p>
        <h2 className="mt-2 text-xl font-extrabold leading-tight text-black">Receber novidades da Gráfica Viva?</h2>
        <p className="mt-3 text-sm leading-relaxed text-black/65">
          Podemos avisar-te quando houver novos conteúdos, actualizações e ofertas da Gráfica Viva.
        </p>

        {erro && <p className="mt-3 text-sm text-rose-600">{erro}</p>}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={negar} disabled={aActivar} className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5 disabled:opacity-60">
            Agora não
          </button>
          <button type="button" onClick={() => void aceitar()} disabled={aActivar} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
            {aActivar ? 'A activar...' : 'Quero receber'}
          </button>
        </div>
      </div>
    </div>
  );
}
