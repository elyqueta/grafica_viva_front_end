'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export function usePaginacaoScroll<T>(items: T[], tamanhoPagina = 6) {
  const [visiveis, setVisiveis] = useState(tamanhoPagina);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const aCarregarRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const total = items.length;
  const lista = useMemo(() => items.slice(0, visiveis), [items, visiveis]);
  const temMais = visiveis < total;

  useEffect(() => {
    setVisiveis(tamanhoPagina);
    setACarregarMais(false);
    aCarregarRef.current = false;
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, [items, tamanhoPagina]);

  useEffect(() => {
    if (!temMais) {
      setACarregarMais(false);
      aCarregarRef.current = false;
      return;
    }
    const el = sentinelRef.current;
    if (!el) return;

    const obs = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      if (aCarregarRef.current) return;
      aCarregarRef.current = true;
      setACarregarMais(true);
      timerRef.current = window.setTimeout(() => {
        setVisiveis((v) => Math.min(v + tamanhoPagina, total));
        aCarregarRef.current = false;
        setACarregarMais(false);
      }, 500);
    }, { rootMargin: '200px 0px' });

    obs.observe(el);
    return () => {
      obs.disconnect();
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [temMais, tamanhoPagina, total, visiveis]);

  return { lista, temMais, aCarregarMais, sentinelRef };
}
