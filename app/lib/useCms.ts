'use client';

import { useCallback, useEffect, useState } from 'react';
import type { EstadoCms } from '../components/EstadoConteudo';

/** Carrega listas da API pública com os 5 estados: carregando, sucesso, vazio, erro e parcial (reserva). */
export function useCmsLista<T>(
  carregar: () => Promise<T[]>,
  reserva: T[],
): { estado: EstadoCms; dados: T[]; recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoCms>('carregando');
  const [dados, setDados] = useState<T[]>(reserva);
  const [tentativa, setTentativa] = useState(0);

  const recarregar = useCallback(() => {
    setEstado('carregando');
    setTentativa((n) => n + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    const timer = setTimeout(() => {
      if (!activo) return;
      setDados(reserva);
      setEstado('parcial');
    }, 6000);
    carregar()
      .then((lista) => {
        if (!activo) return;
        clearTimeout(timer);
        if (Array.isArray(lista) && lista.length > 0) {
          setDados(lista);
          setEstado('sucesso');
        } else if (Array.isArray(lista)) {
          setDados([]);
          setEstado('vazio');
        } else {
          setDados(reserva);
          setEstado('parcial');
        }
      })
      .catch(() => {
        if (!activo) return;
        clearTimeout(timer);
        setDados(reserva);
        setEstado(reserva.length > 0 ? 'parcial' : 'erro');
      });
    return () => { activo = false; clearTimeout(timer); };
    // carregar e reserva são estáveis nos chamadores (funções e constantes de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa]);

  return { estado, dados, recarregar };
}

/** Carrega mapas de secções/chaves da API pública com os mesmos 5 estados. */
export function useCmsMapa<T>(
  carregar: () => Promise<Record<string, T>>,
  reserva: Record<string, T>,
): { estado: EstadoCms; dados: Record<string, T>; recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoCms>('carregando');
  const [dados, setDados] = useState<Record<string, T>>(reserva);
  const [tentativa, setTentativa] = useState(0);

  const recarregar = useCallback(() => {
    setEstado('carregando');
    setTentativa((n) => n + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    const timer = setTimeout(() => {
      if (!activo) return;
      setDados(reserva);
      setEstado('parcial');
    }, 6000);
    carregar()
      .then((mapa) => {
        if (!activo) return;
        clearTimeout(timer);
        if (mapa && Object.keys(mapa).length > 0) {
          setDados({ ...reserva, ...mapa });
          setEstado('sucesso');
        } else {
          setDados(reserva);
          setEstado(Object.keys(reserva).length > 0 ? 'parcial' : 'vazio');
        }
      })
      .catch(() => {
        if (!activo) return;
        clearTimeout(timer);
        setDados(reserva);
        setEstado(Object.keys(reserva).length > 0 ? 'parcial' : 'erro');
      });
    return () => { activo = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa]);

  return { estado, dados, recarregar };
}
