'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/** Estrutura comum dos modais do painel, com transições de transitions.dev. */
export function ModalAcao({
  titulo,
  descricao,
  icone,
  children,
  onFechar,
  largo = false,
}: {
  titulo: string;
  descricao?: string;
  icone: React.ReactNode;
  children: React.ReactNode;
  onFechar: () => void;
  largo?: boolean;
}) {
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    setMontado(true);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onFechar]);

  useEffect(() => {
    if (!montado) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = anterior; };
  }, [montado]);

  if (!montado) return null;

  // Portal para body: mantém o modal centrado na janela mesmo quando
  // uma transição de página aplica transform/filter a um ancestor.
  return createPortal(
    <div
      className="t-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-acao-titulo"
      onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}
    >
      <div className={`t-resize t-modal-card max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-black/10 bg-white p-5 shadow-xl sm:max-h-[90vh] sm:rounded-sm sm:p-6 ${largo ? 'sm:max-w-3xl' : 'sm:max-w-md'}`}>
        <div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-rose-600/10 text-rose-600">
              {icone}
            </div>
            <div className="min-w-0 flex-1">
              <p id="modal-acao-titulo" className="text-base font-semibold text-black">{titulo}</p>
              {descricao && <p className="mt-1 text-sm text-black/60">{descricao}</p>}
            </div>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="t-modal-content mt-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
