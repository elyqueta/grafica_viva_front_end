'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { EstadoMensagem } from './EstadoMensagem';

type Modo = 'configurar' | 'verificar';

/**
 * Fluxo 2FA em modal. Temporariamente congelado (EXIGIR_2FA=false na API);
 * mantido sem dados técnicos visíveis e com transições suaves para reactivação.
 */
export function Modal2FA({
  modo,
  onConcluido,
}: {
  modo: Modo;
  onConcluido: () => void;
}) {
  const [etapa, setEtapa] = useState<'palavra-passe' | 'codigo'>(modo === 'verificar' ? 'codigo' : 'palavra-passe');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function activar() {
    setErro(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/two-factor/enable', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setErro('Não foi possível activar o 2FA. Confirma a palavra-passe.');
        return;
      }
      setEtapa('codigo');
    } catch {
      setErro('Não foi possível ligar ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function confirmar() {
    setErro(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/two-factor/verify-totp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        setErro('Código inválido. Tente novamente.');
        return;
      }
      onConcluido();
    } catch {
      setErro('Não foi possível ligar ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const titulo = etapa === 'palavra-passe' ? 'Confirmar identidade' : 'Autenticação em dois passos';
  const descricao =
    etapa === 'palavra-passe'
      ? 'Introduz a tua palavra-passe para activar a autenticação em dois passos.'
      : 'Introduz o código da tua app autenticadora.';

  return createPortal(
    <div className="t-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4" role="dialog" aria-modal="true" aria-labelledby="modal-2fa-titulo">
      <div className="t-resize t-modal-card w-full max-w-md rounded-sm border border-black/10 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-rose-600/10 text-rose-600">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p id="modal-2fa-titulo" className="text-base font-semibold text-black">{titulo}</p>
            <p className="mt-1 text-sm text-black/60">{descricao}</p>
          </div>
        </div>

        <div key={etapa} className="t-modal-content mt-5 space-y-4">
          {erro && <EstadoMensagem variante="erro" titulo="Não foi possível continuar" mensagem={erro} />}

          {etapa === 'palavra-passe' ? (
            <label className="block">
              <span className="text-sm font-medium text-black/80">Palavra-passe actual</span>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 pr-10 text-sm outline-none focus:border-rose-600"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-black/50 hover:text-black"
                  aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          ) : (
            <label className="block">
              <span className="text-sm font-medium text-black/80">Código</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600"
              />
            </label>
          )}

          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={etapa === 'palavra-passe' ? activar : confirmar}
              disabled={loading || (etapa === 'palavra-passe' ? !password : !code)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              {loading
                ? etapa === 'palavra-passe' ? 'A activar...' : 'A confirmar...'
                : etapa === 'palavra-passe' ? 'Activar 2FA' : 'Confirmar'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
