'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import SplashCursor from '../../components/SplashCursor/SplashCursor';
import { ToastPainel } from '../components/ToastPainel';

const IMAGEM_LATERAL =
  'https://images.unsplash.com/photo-1693031630369-bd429a57f115?w=1600&q=80&auto=format&fit=crop';

const inputCls =
  'w-full rounded-sm border border-black/15 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-rose-600';

export default function EntrarPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fecharErro = useCallback(() => setErro(null), []);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setErro('Email ou palavra-passe incorrectos.');
        return;
      }
      router.push('/cpn');
      router.refresh();
    } catch {
      setErro('Não foi possível ligar ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-amber-50 lg:grid-cols-2">
      {erro && (
        <ToastPainel variante="erro" titulo="Não foi possível entrar" mensagem={erro} onFechar={fecharErro} />
      )}

      <section className="flex items-center justify-center px-6 py-12">
        <div className="fade-up-soft w-full max-w-sm">
          <Image src="/logo.png" alt="Gráfica Viva" width={160} height={160} priority className="h-32 w-32 object-contain sm:h-40 sm:w-40" />
          <h1 className="mt-8 text-3xl font-extrabold text-black sm:text-4xl">Bem-vindo de volta</h1>
          <p className="mt-2 text-sm text-black/60">Entre para gerir o seu site.</p>

          <form onSubmit={onLogin} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-black/80">Email</span>
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </label>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-black/80">Palavra-passe</label>
              <div className="relative">
                <input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-12`} />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-black/45 hover:text-black">
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              {loading ? 'A entrar...' : 'Entrar'}
            </button>
          </form>
        </div>
      </section>

      <aside className="relative m-4 hidden overflow-hidden rounded-3xl bg-black lg:block">
        <Image src={IMAGEM_LATERAL} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
        <SplashCursor rainbow size={1} force={1} swirl={3} trail={1} clickSplash contained zIndex={20} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-10">
          <p className="text-xs font-semibold tracking-widest text-white/70">[gráfica viva]</p>
          <p className="mt-3 max-w-md text-3xl font-extrabold leading-tight text-amber-50 xl:text-4xl">
            As ideias ganham cor aqui.
          </p>
        </div>
      </aside>
    </main>
  );
}
