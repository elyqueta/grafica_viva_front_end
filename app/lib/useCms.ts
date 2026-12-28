'use client';

import { useCallback, useEffect, useState } from 'react';
import type { EstadoCms } from '../components/EstadoConteudo';

/** Carrega listas da API pública. O servidor é a única fonte de conteúdo (sem fallback estático). */
export function useCmsLista<T>(
  carregar: () => Promise<T[]>,
  _reserva: T[],
): { estado: EstadoCms; dados: T[]; recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoCms>('carregando');
  const [dados, setDados] = useState<T[]>([]);
  const [tentativa, setTentativa] = useState(0);

  const recarregar = useCallback(() => {
    setEstado('carregando');
    setDados([]);
    setTentativa((n) => n + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    setEstado('carregando');
    carregar()
      .then((lista) => {
        if (!activo) return;
        if (Array.isArray(lista) && lista.length > 0) {
          setDados(lista);
          setEstado('sucesso');
        } else {
          setDados([]);
          setEstado('vazio');
        }
      })
      .catch(() => {
        if (!activo) return;
        setDados([]);
        setEstado('erro');
      });
    return () => { activo = false; };
    // carregar é estável nos chamadores (função de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa]);

  return { estado, dados, recarregar };
}

/** Carrega mapas de secções/chaves da API pública (sem fallback estático). */
export function useCmsMapa<T>(
  carregar: () => Promise<Record<string, T>>,
  _reserva: Record<string, T>,
): { estado: EstadoCms; dados: Record<string, T>; recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoCms>('carregando');
  const [dados, setDados] = useState<Record<string, T>>({});
  const [tentativa, setTentativa] = useState(0);

  const recarregar = useCallback(() => {
    setEstado('carregando');
    setDados({});
    setTentativa((n) => n + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    setEstado('carregando');
    carregar()
      .then((mapa) => {
        if (!activo) return;
        if (mapa && Object.keys(mapa).length > 0) {
          setDados(mapa);
          setEstado('sucesso');
        } else {
          setDados({});
          setEstado('vazio');
        }
      })
      .catch(() => {
        if (!activo) return;
        setDados({});
        setEstado('erro');
      });
    return () => { activo = false; };
    // carregar é estável nos chamadores (função de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa]);

  return { estado, dados, recarregar };
}
