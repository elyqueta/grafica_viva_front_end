'use client';

import { ImagePlus } from 'lucide-react';

type Props = {
  escuro?: boolean;
  modoEdicao?: boolean;
  onAdicionar?: () => void;
  className?: string;
};

export default function PlaceholderImagem({ escuro = false, modoEdicao = false, onAdicionar, className = '' }: Props) {
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center gap-3 ${escuro ? 'bg-gradient-to-br from-zinc-800 via-zinc-700 to-stone-800 text-amber-50/80' : 'bg-gradient-to-br from-amber-100 via-stone-100 to-rose-100 text-black/45'} ${className}`}>
      <ImagePlus className={`h-8 w-8 ${escuro ? 'text-amber-50/50' : 'text-black/25'}`} aria-hidden="true" />
      <p className="text-sm font-medium">Sem imagem</p>
      {modoEdicao && onAdicionar && (
        <button type="button" data-editor-allow="true" onClick={onAdicionar} className={`mt-1 rounded-full px-4 py-2 text-xs font-semibold ${escuro ? 'bg-amber-50 text-black hover:bg-white' : 'bg-black text-white hover:bg-black/85'}`}>
          Adicionar imagem
        </button>
      )}
    </div>
  );
}
