'use client';

import { createContext, useCallback, useContext } from 'react';
import { useRouter } from 'next/navigation';

type PainelAuthValue = {
  /** Papel do utilizador autenticado (ADMIN ou EDITOR). */
  papel?: string;
  /** Nome do utilizador autenticado. */
  nome?: string;
  /** Faz fetch autenticado. Devolve null quando redireccionou por sessão inválida. */
  fetchProtegido: (path: string, init?: RequestInit) => Promise<Response | null>;
};

const PainelAuthContext = createContext<PainelAuthValue | null>(null);

export function PainelAuthProvider({ children, papel, nome }: { children: React.ReactNode; papel?: string; nome?: string }) {
  const router = useRouter();

  const fetchProtegido = useCallback(
    async (path: string, init?: RequestInit): Promise<Response | null> => {
      const res = await fetch(path, { ...init, credentials: 'include', cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/cpn/entrar');
        return null;
      }
      // Nota: o fluxo de activação/verificação 2FA está temporariamente congelado
      // (EXIGIR_2FA=false na API). Quando for reactivado, o 403
      // DOIS_FACTORES_OBRIGATORIO deve voltar a abrir o Modal2FA aqui.
      return res;
    },
    [router],
  );

  return <PainelAuthContext.Provider value={{ fetchProtegido, papel, nome }}>{children}</PainelAuthContext.Provider>;
}

export function usePainelAuth(): PainelAuthValue {
  const ctx = useContext(PainelAuthContext);
  if (!ctx) throw new Error('usePainelAuth deve ser usado dentro de PainelAuthProvider');
  return ctx;
}
