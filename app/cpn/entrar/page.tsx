'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LockKeyhole, Loader2 } from 'lucide-react';
import { ToastPainel } from '../components/ToastPainel';

export default function EntrarPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function mostrarErro(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      // Nota: verificação 2FA temporariamente congelada (EXIGIR_2FA=false na API).
      if (!res.ok) {
        mostrarErro('Email ou palavra-passe incorrectos.');
        return;
      }
      router.push('/cpn');
      router.refresh();
    } catch {
      mostrarErro('Não foi possível ligar ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-amber-50 px-6 py-16">
      {toast && (
        <ToastPainel
          variante="erro"
          titulo="Não foi possível entrar"
          mensagem={toast}
          onFechar={() => setToast(null)}
        />
      )}
      <div className="mx-auto w-full max-w-md">
        <p className="text-xs font-semibold tracking-widest text-black/40">[acesso]</p>
        <h1 className="mt-3 text-3xl font-extrabold text-black">Gestão</h1>
        <p className="mt-2 text-sm text-black/60">Área reservada.</p>

        <div className="mt-8 rounded-sm border border-black/10 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-rose-600/10 text-rose-600">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-black">Iniciar sessão</p>
              <p className="text-xs text-black/50">Use os seus dados de acesso.</p>
            </div>
          </div>

          <form onSubmit={onLogin} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-black/80">Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600" autoComplete="email" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-black/80">Palavra-passe</span>
              <div className="relative mt-1">
                <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 pr-10 text-sm outline-none focus:border-rose-600" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-black/50 hover:text-black" aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
            <button type="submit" disabled={loading} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              {loading ? 'A entrar...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>

    </main>
  );
}
