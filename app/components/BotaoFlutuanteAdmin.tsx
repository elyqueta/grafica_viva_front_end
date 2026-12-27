'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Globe, LayoutGrid } from 'lucide-react';

type Sessao = { user?: { role?: string } } | null;

export function BotaoFlutuanteAdmin() {
  const [sessao, setSessao] = useState<Sessao>(null);
  const [aberto, setAberto] = useState(false);
  const [aFechar, setAFechar] = useState(false);
  const [escondido, setEscondido] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const closeMs = 150;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('editar') === '1') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEscondido(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/get-session', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (active && data?.session) setSessao(data); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    function fora(e: MouseEvent) { if (aberto && ref.current && !ref.current.contains(e.target as Node)) fechar(); }
    function tecla(e: KeyboardEvent) { if (e.key === 'Escape' && aberto) fechar(); }
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', tecla); };
  }, [aberto]);

  useEffect(() => {
    const check = () => setModalAberto(!!document.querySelector('[role="dialog"][aria-modal="true"]'));
    const obs = new MutationObserver(check);
    obs.observe(document.body, { childList: true, subtree: true });
    check();
    return () => obs.disconnect();
  }, []);

  function abrir() { setAFechar(false); setAberto(true); }
  function fechar() { setAberto(false); setAFechar(true); window.setTimeout(() => setAFechar(false), closeMs); }

  if (escondido || modalAberto || !sessao?.user) return null;

  return (
    <div ref={ref} className="fixed bottom-5 right-5 z-[70]">
      <div className={`t-dropdown absolute bottom-14 right-0 min-w-[180px] rounded-sm border border-black/10 bg-white p-1.5 shadow-lg ${aberto ? 'is-open' : ''} ${aFechar ? 'is-closing' : ''}`} data-origin="bottom-right">
        <Link href="/" onClick={fechar} className="flex items-center gap-2 rounded-sm px-3 py-2.5 text-sm font-medium text-black/75 hover:bg-black/5 hover:text-black">
          <Globe className="h-4 w-4" aria-hidden="true" /> Site
        </Link>
        <Link href="/cpn" onClick={fechar} className="flex items-center gap-2 rounded-sm px-3 py-2.5 text-sm font-medium text-black/75 hover:bg-black/5 hover:text-black">
          <LayoutGrid className="h-4 w-4" aria-hidden="true" /> Backoffice
        </Link>
      </div>
      <button type="button" onClick={() => (aberto ? fechar() : abrir())} aria-label="Abrir opções" aria-expanded={aberto} className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-white shadow-lg transition-colors hover:bg-rose-700">
        <LayoutGrid className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
