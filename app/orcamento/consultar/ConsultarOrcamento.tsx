'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '../../lib/LanguageContext';

type Resultado = {
  referencia: string;
  estado: string;
  servico: string;
  criadoEm: string;
  actualizadoEm: string;
};

const ESTADOS: Record<string, string> = {
  NOVO: 'Recebido',
  LIDO: 'Em análise',
  EM_TRATAMENTO: 'Em tratamento',
  RESPONDIDO: 'Respondido',
  ARQUIVADO: 'Arquivado',
  SPAM: 'Indisponível',
};

function dataPt(v: string) {
  return new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));
}

export function ConsultarHero() {
  const { texto } = useI18n();
  return (
    <section className="bg-amber-50">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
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
  const [referencia, setReferencia] = useState(params.get('referencia') ?? '');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    const ref = params.get('referencia');
    if (ref) setReferencia(ref);
  }, [params]);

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

      {resultado && (
        <div className="mt-6 rounded-sm border border-black/10 bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-widest text-black/40">{texto('orcamento.consultar.resultado', '[resultado]')}</p>
          <p className="mt-3 text-2xl font-extrabold text-black">{texto(`orcamento.consultar.estado.${resultado.estado}`, ESTADOS[resultado.estado] ?? resultado.estado)}</p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.referencia', 'Referência')}</dt><dd className="mt-1 text-black">{resultado.referencia}</dd></div>
            <div><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.servico', 'Serviço')}</dt><dd className="mt-1 text-black">{resultado.servico}</dd></div>
            <div><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.recebidoEm', 'Recebido em')}</dt><dd className="mt-1 text-black/70">{dataPt(resultado.criadoEm)}</dd></div>
            <div><dt className="text-xs font-semibold tracking-wide text-black/40">{texto('orcamento.consultar.actualizadoEm', 'Última actualização')}</dt><dd className="mt-1 text-black/70">{dataPt(resultado.actualizadoEm)}</dd></div>
          </dl>
        </div>
      )}
    </div>
  );
}
