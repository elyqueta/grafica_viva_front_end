'use client';

import { Loader2, ShieldCheck } from 'lucide-react';

export function CarregamentoPainel({
  titulo = 'A carregar',
  mensagem = 'A preparar o painel.',
  altura = 'tela',
}: {
  titulo?: string;
  mensagem?: string;
  altura?: 'tela' | 'conteudo';
}) {
  return (
    <div className={`flex items-center justify-center bg-amber-50 px-6 ${altura === 'tela' ? 'min-h-screen' : 'min-h-[60vh]'}`} role="status" aria-live="polite">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-200 bg-rose-600/10 text-rose-600">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 text-base font-semibold text-black">{titulo}</p>
        <p className="mt-1 text-sm text-black/60">{mensagem}</p>
        <Loader2 className="mt-5 h-6 w-6 animate-spin text-rose-600" aria-hidden="true" />
      </div>
    </div>
  );
}
