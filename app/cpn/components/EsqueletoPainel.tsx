'use client';

import { useEffect, useState } from 'react';

type Variante = 'resumo' | 'tabela' | 'lista';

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
      <div className="overflow-hidden rounded-sm border border-black/10 bg-white">
        <div className="flex h-11 items-center gap-6 border-b border-black/10 bg-amber-50/60 px-4">
          <div className={`h-3 w-24 ${bloco}`} />
          <div className={`h-3 w-28 ${bloco}`} />
          <div className={`h-3 w-20 ${bloco}`} />
          <div className={`ml-auto h-3 w-16 ${bloco}`} />
        </div>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex h-11 items-center gap-6 border-b border-black/5 px-4 last:border-0">
            <div className={`h-3 w-20 ${bloco}`} />
            <div className={`h-3 w-36 ${bloco}`} />
            <div className={`h-3 w-24 ${bloco}`} />
            <div className={`ml-auto h-4 w-16 ${bloco}`} />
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
  tabela: 'min-h-[264px]',
  lista: 'min-h-[212px]',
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
