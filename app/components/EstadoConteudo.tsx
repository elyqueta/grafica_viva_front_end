'use client';

import type { ReactNode } from 'react';
import { AlertCircle, CloudOff, FileSearch, Loader2, TriangleAlert } from 'lucide-react';

export type EstadoCms = 'carregando' | 'vazio' | 'erro' | 'sucesso' | 'parcial';

const ESTILOS: Record<Exclude<EstadoCms, 'sucesso'>, { icone: ReactNode; titulo: string; cls: string; iconeCls: string }> = {
  carregando: {
    icone: <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />,
    titulo: 'A carregar conteúdos',
    cls: 'border-black/10 bg-white text-black/80',
    iconeCls: 'text-rose-600',
  },
  vazio: {
    icone: <FileSearch className="h-6 w-6" aria-hidden="true" />,
    titulo: 'Ainda sem conteúdos',
    cls: 'border-black/10 bg-amber-50 text-black/80',
    iconeCls: 'text-rose-600',
  },
  erro: {
    icone: <AlertCircle className="h-6 w-6" aria-hidden="true" />,
    titulo: 'Não foi possível carregar',
    cls: 'border-rose-200 bg-rose-50 text-rose-900',
    iconeCls: 'text-rose-600',
  },
  parcial: {
    icone: <CloudOff className="h-6 w-6" aria-hidden="true" />,
    titulo: 'A mostrar conteúdos de reserva',
    cls: 'border-amber-200 bg-amber-50 text-amber-900',
    iconeCls: 'text-amber-600',
  },
};

/** Estados vazio, erro, carregamento e reserva com ícone, título, mensagem e acção. */
export function EstadoConteudo({
  estado,
  titulo,
  mensagem,
  acao,
}: {
  estado: Exclude<EstadoCms, 'sucesso'>;
  titulo?: string;
  mensagem?: string;
  acao?: { label: string; onClick: () => void };
}) {
  const cfg = ESTILOS[estado];
  const textos = {
    carregando: ['A carregar conteúdos', 'Estamos a preparar esta secção para ti.'],
    vazio: ['Ainda sem conteúdos', 'Não há registos publicados nesta secção. Volta em breve.'],
    erro: ['Não foi possível carregar', 'Ocorreu um problema ao obter os conteúdos. Tenta novamente.'],
    parcial: ['A mostrar conteúdos de reserva', 'Não foi possível ligar ao servidor, por isso mostramos a versão disponível desta página.'],
  } as const;
  const role = estado === 'erro' ? 'alert' : 'status';

  return (
    <div role={role} className={`rounded-sm border px-6 py-10 text-center ${cfg.cls}`}>
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-white/80 ${cfg.iconeCls}`}>{cfg.icone}</div>
        <p className="mt-4 text-base font-semibold">{titulo ?? textos[estado][0]}</p>
        <p className="mt-2 text-sm opacity-90">{mensagem ?? textos[estado][1]}</p>
        {acao && (
          <button type="button" onClick={acao.onClick} className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
            {acao.label}
          </button>
        )}
      </div>
    </div>
  );
}

/** Variante compacta para avisos dentro de secções que mantêm conteúdo de reserva. */
export function AvisoReserva({ mensagem }: { mensagem?: string }) {
  return (
    <div role="status" className="mb-6 flex items-center justify-center gap-2 rounded-sm border border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900">
      <TriangleAlert className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      <span>{mensagem ?? 'A mostrar a versão de reserva desta secção.'}</span>
    </div>
  );
}
