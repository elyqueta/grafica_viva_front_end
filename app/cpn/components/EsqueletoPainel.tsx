'use client';

import { useEffect, useState } from 'react';

type Variante = 'resumo' | 'tabela' | 'lista' | 'cartoes';

const bloco = 'rounded-sm bg-black/10';

function Esqueleto({ variante }: { variante: Variante }) {
  if (variante === 'resumo') {
    return (
      <div className="grid h-full grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rounded-sm border border-black/10 bg-white p-4">
            <div className={`h-3 w-20 ${bloco}`} />
            <div className={`mt-3 h-8 w-12 ${bloco}`} />
          </div>
        ))}
      </div>
    );
  }

  if (variante === 'tabela') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-sm border border-black/10 bg-white">
            <div className="aspect-[4/3] w-full bg-black/[0.06]" />
            <div className="space-y-2 p-4">
              <div className={`h-2.5 w-16 ${bloco}`} />
              <div className={`h-4 w-3/4 ${bloco}`} />
              <div className={`h-3 w-1/2 ${bloco}`} />
              <div className="flex items-center justify-between gap-3 pt-2">
                <div className={`h-3 w-20 ${bloco}`} />
                <div className={`h-3 w-14 ${bloco}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variante === 'cartoes') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rounded-sm border border-black/10 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className={`h-10 w-10 rounded-full ${bloco}`} />
              <div className={`h-6 w-20 rounded-sm ${bloco}`} />
            </div>
            <div className={`mt-3 h-2.5 w-24 ${bloco}`} />
            <div className={`mt-2 h-4 w-3/4 ${bloco}`} />
            <div className={`mt-2 h-3 w-1/2 ${bloco}`} />
            <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3">
              <div className={`h-3 w-28 ${bloco}`} />
              <div className={`h-3 w-16 ${bloco}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-black/10 bg-white">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex h-[52px] items-center justify-between gap-4 border-b border-black/5 px-4 last:border-0">
          <div className={`h-3 w-48 max-w-[60%] ${bloco}`} />
          <div className={`h-3 w-28 shrink-0 ${bloco}`} />
        </div>
      ))}
    </div>
  );
}

const alturas: Record<Variante, string> = {
  resumo: 'min-h-[300px] sm:min-h-[210px]',
  tabela: 'min-h-[320px]',
  lista: 'min-h-[212px]',
  cartoes: 'min-h-[260px]',
};

/**
 * Skeleton loader and reveal (transitions.dev).
 * O esqueleto e o conteúdo ocupam o mesmo slot: ao chegarem os dados,
 * fazem cross-fade com cross-blur sem saltar o layout.
 */
export function RevelacaoPainel({
  pronto,
  variante,
  children,
}: {
  pronto: boolean;
  variante: Variante;
  children: React.ReactNode;
}) {
  const [revelado, setRevelado] = useState(false);
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (!pronto) {
      setRevelado(false);
      setCiclo((n) => n + 1);
      return;
    }
    const raf = requestAnimationFrame(() => setRevelado(true));
    return () => cancelAnimationFrame(raf);
  }, [pronto]);

  return (
    <div
      className={`t-skel min-w-0 ${alturas[variante]} ${revelado ? 'is-revealed' : ''}`}
      role={pronto ? undefined : 'status'}
      aria-live="polite"
      aria-busy={!pronto}
      aria-label={pronto ? undefined : 'A carregar dados'}
    >
      <div key={ciclo} className="t-skel-skeleton min-w-0 is-pulsing" aria-hidden="true">
        <Esqueleto variante={variante} />
      </div>
      <div className="t-skel-content min-w-0">{children}</div>
    </div>
  );
}
