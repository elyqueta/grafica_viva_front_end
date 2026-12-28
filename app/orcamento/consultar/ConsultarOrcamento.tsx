'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, FileSearch, Inbox, X } from 'lucide-react';
import { useI18n } from '../../lib/LanguageContext';

type Resultado = {
  referencia: string;
  estado: string;
  servico: string;
  resposta?: string | null;
  criadoEm: string;
  actualizadoEm: string;
};

const ESTADOS: Record<string, { label: string; desc: string; icon: typeof Inbox; cls: string; bg: string }> = {
  NOVO: { label: 'Recebido', desc: 'Recebemos o seu pedido e vamos analisá-lo em breve.', icon: Inbox, cls: 'text-rose-700', bg: 'bg-rose-50' },
  LIDO: { label: 'Em análise', desc: 'A nossa equipa já está a analisar o seu pedido.', icon: FileSearch, cls: 'text-amber-700', bg: 'bg-amber-50' },
  EM_TRATAMENTO: { label: 'Em tratamento', desc: 'O seu pedido está a ser tratado pela nossa equipa.', icon: Clock, cls: 'text-sky-700', bg: 'bg-sky-50' },
  RESPONDIDO: { label: 'Respondido', desc: 'O seu pedido já foi respondido. Verifique o seu email.', icon: CheckCircle2, cls: 'text-emerald-700', bg: 'bg-emerald-50' },
  ARQUIVADO: { label: 'Arquivado', desc: 'Este pedido foi arquivado.', icon: CheckCircle2, cls: 'text-stone-600', bg: 'bg-stone-100' },
  SPAM: { label: 'Indisponível', desc: 'Não foi possível apresentar o estado deste pedido.', icon: FileSearch, cls: 'text-stone-600', bg: 'bg-stone-100' },
};

function dataPt(v: string) {
  return new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));
}

function nomeServico(v: string) {
  return v.includes('-') && !v.includes(' ') ? v.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) : v;
}

export function ConsultarHero() {
  const { texto } = useI18n();
  return (
    <section className="bg-amber-50">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-28 lg:px-8 lg:pb-24 lg:pt-36">
        <p className="text-xs font-semibold tracking-widest text-black/40">{texto('orcamento.consultar.label', '[consultar]')}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-black sm:text-5xl lg:text-6xl">
          {texto('orcamento.consultar.title', 'Acompanhe o seu pedido')}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-black/65">
          {texto('orcamento.consultar.subtitle', 'Introduza a referência do pedido e o email usado no orçamento para ver o estado actual.')}
        </p>
      </div>
    </section>
  );
}

export function ConsultarOrcamento() {
  const params = useSearchParams();
  const { texto } = useI18n();
  const [referencia, setReferencia] = useState(() => params.get('referencia') ?? '');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setResultado(null);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ referencia: referencia.trim(), email: email.trim() });
      const res = await fetch(`/api/publico/orcamentos/consultar?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErro(data?.message || texto('orcamento.consultar.erroPedido', 'Não foi possível consultar o pedido.'));
        return;
      }
      setResultado(data.dados as Resultado);
    } catch {
      setErro(texto('orcamento.consultar.erroServidor', 'Não foi possível ligar ao servidor. Tente novamente.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!resultado) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setResultado(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resultado]);

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={consultar} className="rounded-sm border border-black/10 bg-white p-6 sm:p-8">
        <div className="grid gap-5">
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-black/70">{texto('orcamento.consultar.refLabel', 'referência *')}</span>
            <input value={referencia} onChange={(e) => setReferencia(e.target.value.toUpperCase())} required placeholder="OV-XXXXXXXX" className="w-full rounded-sm border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition-colors focus:border-rose-600" />
          </label>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-black/70">{texto('orcamento.consultar.emailLabel', 'email usado no pedido *')}</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nome@empresa.ao" className="w-full rounded-sm border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition-colors focus:border-rose-600" />
          </label>
          {erro && <p className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{erro}</p>}
          <button type="submit" disabled={loading} className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-70">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {loading ? texto('orcamento.consultar.aConsultar', 'A consultar...') : texto('orcamento.consultar.botao', 'Consultar estado')}
          </button>
        </div>
      </form>

      {resultado && (() => {
        const estado = ESTADOS[resultado.estado] ?? { label: resultado.estado, desc: 'Estado do seu pedido.', icon: FileSearch, cls: 'text-black/70', bg: 'bg-stone-100' };
        const Icon = estado.icon;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true" aria-label="Estado do pedido" onClick={(e) => { if (e.target === e.currentTarget) setResultado(null); }}>
            <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl sm:rounded-sm">
              <div className="flex items-start justify-between gap-3 border-b border-black/10 px-6 py-4">
                <p className="text-sm font-semibold text-black">{texto('orcamento.consultar.resultado', 'Estado do seu pedido')}</p>
                <button type="button" onClick={() => setResultado(null)} className="cursor-pointer rounded-sm p-1 text-black/40 hover:bg-black/5 hover:text-black" aria-label="Fechar"><X className="h-4 w-4" /></button>
              </div>
              <div className="px-6 py-8 text-center">
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${estado.bg} ${estado.cls}`}>
                  <Icon className="h-8 w-8" />
                </div>
                <p className="mt-5 text-2xl font-extrabold text-black">{texto(`orcamento.consultar.estado.${resultado.estado}`, estado.label)}</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/60">{estado.desc}</p>
                <div className="mx-auto mt-6 inline-flex items-center rounded-full border border-black/10 bg-amber-50 px-4 py-2 text-xs font-semibold tracking-wide text-black/70">
                  {resultado.referencia}
                </div>
                {resultado.resposta?.trim() && (
                  <div className="mx-auto mt-6 max-w-md rounded-sm border border-rose-100 bg-rose-50/40 px-5 py-4 text-left">
                    <p className="text-xs font-semibold tracking-wide text-rose-700/70">Resposta da Gráfica Viva</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/75">{resultado.resposta}</p>
                  </div>
                )}
              </div>
              <dl className="grid gap-px border-t border-black/10 bg-black/5 text-sm sm:grid-cols-2">
                <div className="bg-white px-6 py-4"><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.servico', 'Serviço')}</dt><dd className="mt-1 text-black">{nomeServico(resultado.servico)}</dd></div>
                <div className="bg-white px-6 py-4"><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.referencia', 'Referência')}</dt><dd className="mt-1 text-black">{resultado.referencia}</dd></div>
                <div className="bg-white px-6 py-4"><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.recebidoEm', 'Recebido em')}</dt><dd className="mt-1 text-black/70">{dataPt(resultado.criadoEm)}</dd></div>
                <div className="bg-white px-6 py-4"><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.actualizadoEm', 'Última actualização')}</dt><dd className="mt-1 text-black/70">{dataPt(resultado.actualizadoEm)}</dd></div>
              </dl>
              <div className="flex justify-end border-t border-black/10 px-6 py-4">
                <button type="button" onClick={() => setResultado(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
