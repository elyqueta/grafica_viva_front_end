import type { LucideIcon } from 'lucide-react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

type Variante = 'sucesso' | 'erro' | 'aviso' | 'info';
type Layout = 'inline' | 'centro';

const mapa: Record<Variante, { icon: LucideIcon; cls: string; iconCls: string; btnCls: string }> = {
  sucesso: {
    icon: CheckCircle2,
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconCls: 'text-emerald-600',
    btnCls: 'bg-emerald-600 text-white hover:bg-emerald-700',
  },
  erro: {
    icon: AlertCircle,
    cls: 'border-rose-200 bg-rose-50 text-rose-800',
    iconCls: 'text-rose-600',
    btnCls: 'bg-rose-600 text-white hover:bg-rose-700',
  },
  aviso: {
    icon: TriangleAlert,
    cls: 'border-amber-200 bg-amber-50 text-amber-900',
    iconCls: 'text-amber-600',
    btnCls: 'bg-amber-600 text-white hover:bg-amber-700',
  },
  info: {
    icon: Info,
    cls: 'border-black/10 bg-white text-black/80',
    iconCls: 'text-black/50',
    btnCls: 'bg-black text-white hover:bg-black/80',
  },
};

export function EstadoMensagem({
  variante,
  titulo,
  mensagem,
  acao,
  layout = 'inline',
}: {
  variante: Variante;
  titulo: string;
  mensagem: string;
  acao?: { label: string; onClick: () => void };
  layout?: Layout;
}) {
  const cfg = mapa[variante];
  const Icon = cfg.icon;
  const role = variante === 'erro' ? 'alert' : 'status';

  if (layout === 'centro') {
    return (
      <div role={role} className={`rounded-sm border px-6 py-10 text-center ${cfg.cls}`}>
        <div className="mx-auto flex max-w-md flex-col items-center">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-white/70 ${cfg.iconCls}`}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-base font-semibold">{titulo}</p>
          <p className="mt-2 text-sm opacity-90">{mensagem}</p>
          {acao && (
            <button
              type="button"
              onClick={acao.onClick}
              className={`mt-6 inline-flex cursor-pointer items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${cfg.btnCls}`}
            >
              {acao.label}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div role={role} className={`rounded-sm border px-4 py-3 ${cfg.cls}`}>
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{titulo}</p>
          <p className="mt-1 text-sm opacity-90">{mensagem}</p>
          {acao && (
            <button type="button" onClick={acao.onClick} className="mt-3 inline-flex cursor-pointer text-sm font-semibold underline underline-offset-4">
              {acao.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
