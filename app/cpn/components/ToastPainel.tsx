'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

export type ToastVariante = 'sucesso' | 'erro' | 'aviso' | 'info';

const mapa = {
  sucesso: { cor: 'text-emerald-600', fundo: 'bg-emerald-50', borda: 'border-emerald-200' },
  erro: { cor: 'text-rose-600', fundo: 'bg-rose-50', borda: 'border-rose-200' },
  aviso: { cor: 'text-amber-600', fundo: 'bg-amber-50', borda: 'border-amber-200' },
  info: { cor: 'text-black/50', fundo: 'bg-black/5', borda: 'border-black/10' },
} as const;

const iconos = {
  sucesso: CheckCircle2,
  erro: AlertCircle,
  aviso: TriangleAlert,
  info: Info,
} as const;

/** Notificação temporária no canto da janela, com portal para escapar a transformações de página. */
export function ToastPainel({
  variante,
  titulo,
  mensagem,
  onFechar,
  duracao = 4000,
}: {
  variante: ToastVariante;
  titulo: string;
  mensagem: string;
  onFechar: () => void;
  duracao?: number;
}) {
  useEffect(() => {
    const temporizador = window.setTimeout(onFechar, duracao);
    return () => window.clearTimeout(temporizador);
  }, [mensagem, titulo, duracao, onFechar]);

  const cfg = mapa[variante];
  const Icon = iconos[variante];

  return createPortal(
    <div
      className={`t-toast fixed right-4 top-4 z-[60] w-[min(24rem,calc(100vw-2rem))] rounded-sm border bg-white p-4 shadow-lg ${cfg.borda}`}
      role={variante === 'erro' ? 'alert' : 'status'}
      aria-live={variante === 'erro' ? 'assertive' : 'polite'}
    >
      <div className="flex items-start gap-3">
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cfg.fundo} ${cfg.cor}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-black">{titulo}</p>
          <p className="mt-1 text-sm text-black/70">{mensagem}</p>
        </div>
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar notificação"
          className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
