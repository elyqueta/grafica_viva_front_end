'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';

export function AvisoConteudoToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const aviso = params.get('aviso');
    const por = params.get('por');
    if (!aviso || !por) return;
    const acao = aviso === 'publicada' ? 'publicado' : aviso === 'adicionado' ? 'adicionado' : aviso === 'apagado' ? 'apagado' : 'editado';
    setMsg(`Conteúdo ${acao} por ${por}`);
    // limpar params da URL
    const next = new URLSearchParams(params.toString());
    next.delete('aviso');
    next.delete('por');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(null), 6000);
    return () => window.clearTimeout(t);
  }, [msg]);

  if (!msg) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] max-w-sm rounded-sm border border-black/10 bg-white px-4 py-3 shadow-lg" role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-600" aria-hidden="true" />
        <p className="text-sm text-black/80">{msg}</p>
        <button type="button" onClick={() => setMsg(null)} className="ml-1 shrink-0 cursor-pointer rounded-sm p-0.5 text-black/35 hover:bg-black/5 hover:text-black" aria-label="Fechar">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
