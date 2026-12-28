'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart3, Bell, FileText, LogOut, Menu, MessageSquare, Users, X, Activity, PencilRuler } from 'lucide-react';
import { PainelAuthProvider } from '../lib/PainelAuthContext';
import { iniciais } from '../lib/iniciais';
import { CarregamentoPainel } from '../components/CarregamentoPainel';
import { TransicaoPagina } from '../components/TransicaoPagina';

type Sessao = { user?: { name?: string; email?: string; role?: string } } | null;

const links = [
  { href: '/cpn', label: 'Início', icon: BarChart3 },
  { href: '/cpn/orcamentos', label: 'Orçamentos', icon: MessageSquare },
  { href: '/cpn/notificacoes', label: 'Notificações', icon: Bell },
  { href: '/cpn/conteudos', label: 'Conteúdos', icon: FileText },
  { href: '/cpn/editor', label: 'Editar site', icon: PencilRuler },
  { href: '/cpn/actividade', label: 'Actividade', icon: Activity },
];

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sessao, setSessao] = useState<Sessao>(undefined as unknown as Sessao);
  const [menu, setMenu] = useState(false);
  const [sidebarAberta, setSidebarAberta] = useState(() => !pathname.startsWith('/cpn/editor'));
  const [loading, setLoading] = useState(true);
  const [naoLidas, setNaoLidas] = useState(0);
  const eEditor = pathname.startsWith('/cpn/editor');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/get-session', { credentials: 'include', cache: 'no-store' });
        const data = res.ok ? await res.json() : null;
        if (!active) return;
        if (!data?.session) {
          router.replace('/cpn/entrar');
          return;
        }
        setSessao(data);
      } catch {
        if (!active) return;
        router.replace('/cpn/entrar');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (!sessao?.user) return;
    let activo = true;
    const carregar = async () => {
      try {
        const res = await fetch('/api/v1/notificacoes/contagem', { credentials: 'include', cache: 'no-store' });
        if (!res.ok || !activo) return;
        const data = await res.json();
        if (activo) setNaoLidas(data?.dados?.naoLidas ?? 0);
      } catch {}
    };
    void carregar();
    const t = window.setInterval(carregar, 30000);
    return () => { activo = false; window.clearInterval(t); };
  }, [sessao?.user]);

  async function sair() {
    await fetch('/api/auth/sign-out', { method: 'POST', credentials: 'include' }).catch(() => undefined);
    router.replace('/cpn/entrar');
    router.refresh();
  }

  if (loading) {
    return <CarregamentoPainel titulo="A carregar" mensagem="A ligar ao servidor." />;
  }

  if (!sessao) return null;

  const Nav = (
    <nav className="flex h-full flex-col">
      <div className="border-b border-black/10 px-4 py-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-end gap-3">
            <Image src="/logo.png" alt="Gráfica Viva" width={72} height={72} className="h-[72px] w-[72px] rounded-full object-cover" />
            <p className="pb-1 text-sm font-extrabold leading-none text-black">Gráfica Viva</p>
          </div>
          <button type="button" onClick={() => setSidebarAberta((v) => !v)} className="hidden cursor-pointer rounded-sm p-2 text-black/50 hover:bg-black/5 hover:text-black lg:inline-flex" aria-label={sidebarAberta ? 'Fechar menu lateral' : 'Abrir menu lateral'} title={sidebarAberta ? 'Fechar menu lateral' : 'Abrir menu lateral'}>
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-1 p-3">
        {[
          ...links,
          ...(sessao.user?.role === 'ADMIN'
            ? [{ href: '/cpn/utilizadores', label: 'Utilizadores', icon: Users }]
            : []),
        ].map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} onClick={() => setMenu(false)} className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-rose-600 text-white' : 'text-black/70 hover:bg-black/5 hover:text-black'}`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {href === '/cpn/notificacoes' && naoLidas > 0 && (
                <span className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white text-rose-700' : 'bg-rose-600 text-white'}`}>
                  {naoLidas > 99 ? '99+' : naoLidas}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      <div className="border-t border-black/10 p-3">
        {(() => {
          const nome = sessao?.user?.name ?? 'Gestão';
          const email = sessao?.user?.email ?? '';
          const ativo = pathname === '/cpn/perfil';
          return (
            <Link href="/cpn/perfil" onClick={() => setMenu(false)} className={`mb-3 flex items-center gap-3 rounded-sm px-3 py-2 transition-colors ${ativo ? 'bg-rose-600/10' : 'hover:bg-black/5'}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600/10 text-xs font-bold text-rose-600" aria-hidden="true">
                {iniciais(nome)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-black/50">{email}</p>
                <p className="flex items-center gap-2 truncate text-sm font-semibold text-black">
                  <span className="truncate">{nome}</span>
                  {sessao.user?.role && (
                    <span className="shrink-0 rounded-sm bg-rose-600/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-600">
                      {sessao.user.role === 'ADMIN' ? 'Admin' : 'Editor'}
                    </span>
                  )}
                </p>
              </div>
            </Link>
          );
        })()}
        <button type="button" onClick={sair} className="flex w-full cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5 hover:text-black">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sair
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-amber-50 text-black">
      <div className={`lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-black/10 bg-amber-50 ${eEditor ? 'px-3 py-2' : 'px-4 py-3'}`}>
        <p className="text-sm font-extrabold">{eEditor ? 'Editor' : 'Gestão'}</p>
        <button type="button" onClick={() => setMenu((v) => !v)} className="cursor-pointer rounded-sm p-2 hover:bg-black/5" aria-label="Menu">
          {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menu && <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setMenu(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-black/10 bg-amber-50 transition-transform duration-300 ${menu ? 'translate-x-0' : '-translate-x-full'} ${sidebarAberta ? 'lg:translate-x-0' : 'lg:-translate-x-full'}`}>{Nav}</aside>
      <button type="button" onClick={() => setSidebarAberta((v) => !v)} className={`fixed top-3 z-[60] hidden cursor-pointer rounded-sm border border-black/10 bg-amber-50 p-2 text-black/60 shadow-sm transition-all duration-300 hover:bg-black/5 hover:text-black lg:inline-flex ${sidebarAberta ? 'left-[268px]' : 'left-3'}`} aria-label={sidebarAberta ? 'Fechar menu lateral' : 'Abrir menu lateral'} title={sidebarAberta ? 'Fechar menu lateral' : 'Abrir menu lateral'}>
        <Menu className="h-4 w-4" />
      </button>
      <main className={`min-h-screen min-w-0 transition-[padding] duration-300 ${sidebarAberta ? 'lg:pl-64' : 'lg:pl-0'}`}>
        <PainelAuthProvider papel={sessao.user?.role} nome={sessao.user?.name}>
          <div className={eEditor ? 'min-w-0 p-0' : 'mx-auto min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8'}>
            <TransicaoPagina>{children}</TransicaoPagina>
          </div>
        </PainelAuthProvider>
      </main>
    </div>
  );
}
