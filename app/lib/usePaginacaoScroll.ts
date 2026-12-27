'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export function usePaginacaoScroll<T>(items: T[], tamanhoPagina = 6) {
  const [visiveis, setVisiveis] = useState(tamanhoPagina);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const total = items.length;
  const lista = useMemo(() => items.slice(0, visiveis), [items, visiveis]);
  const temMais = visiveis < total;

  useEffect(() => {
    setVisiveis(tamanhoPagina);
  }, [items, tamanhoPagina]);

  useEffect(() => {
    if (!temMais) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      setACarregarMais(true);
      window.setTimeout(() => {
        setVisiveis((v) => Math.min(v + tamanhoPagina, total));
        setACarregarMais(false);
      }, 450);
    }, { rootMargin: '300px 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [temMais, tamanhoPagina, total]);

  return { lista, temMais, aCarregarMais, sentinelRef };
}
