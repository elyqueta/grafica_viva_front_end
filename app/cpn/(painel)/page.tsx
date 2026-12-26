'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { EstadoMensagem } from '../components/EstadoMensagem';
import { RevelacaoPainel } from '../components/EsqueletoPainel';
import { usePainelAuth } from '../lib/PainelAuthContext';

type Contagem = { dados: { NOVO: number; LIDO: number; EM_TRATAMENTO: number; RESPONDIDO: number; ARQUIVADO: number; SPAM: number; TOTAL: number } };
type Chave = 'NOVO' | 'LIDO' | 'EM_TRATAMENTO' | 'RESPONDIDO' | 'ARQUIVADO' | 'SPAM';
const CHAVES: Chave[] = ['NOVO', 'LIDO', 'EM_TRATAMENTO', 'RESPONDIDO', 'ARQUIVADO', 'SPAM'];
const CORES: Record<Chave, string> = { NOVO: '#e11d48', LIDO: '#f59e0b', EM_TRATAMENTO: '#0ea5e9', RESPONDIDO: '#10b981', ARQUIVADO: '#6b7280', SPAM: '#a855f7' };
const LABELS: Record<Chave, string> = { NOVO: 'Novos', LIDO: 'Lidos', EM_TRATAMENTO: 'Em análise', RESPONDIDO: 'Respondidos', ARQUIVADO: 'Arquivados', SPAM: 'Spam' };

function Donut({ dados }: { dados: Contagem['dados'] }) {
  const items = CHAVES.map((k) => ({ k, v: dados[k], cor: CORES[k], label: LABELS[k] }));
  const total = Math.max(dados.TOTAL, 1);
  let acc = 0;
  const raio = 54; const circ = 2 * Math.PI * raio;
  const [hover, setHover] = useState<string | null>(null);
  const ativo = hover ? items.find((i) => i.k === hover) : null;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={raio} fill="none" stroke="#00000010" strokeWidth="12" />
          {items.map((item) => {
            const frac = item.v / total;
            const dash = frac * circ;
            const offset = -acc * circ;
            acc += frac;
            return <circle key={item.k} cx="60" cy="60" r={raio} fill="none" stroke={item.cor} strokeWidth={hover === item.k ? 14 : 12} strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={offset} className="transition-all duration-200" onMouseEnter={() => setHover(item.k)} onMouseLeave={() => setHover(null)} />;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-extrabold text-black">{ativo ? ativo.v : dados.TOTAL}</p>
          <p className="text-[11px] font-medium text-black/50">{ativo ? ativo.label : 'Total'}</p>
        </div>
      </div>
      <div className="grid w-full grid-cols-1 gap-1 sm:grid-cols-2">
        {items.map((item) => (
          <button key={item.k} type="button" onMouseEnter={() => setHover(item.k)} onMouseLeave={() => setHover(null)} className={`flex items-center gap-2 rounded-sm px-2 py-1.5 text-left text-xs ${hover === item.k ? 'bg-black/5' : ''}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.cor }} />
            <span className="min-w-0 flex-1 text-black/70">{item.label}</span>
            <span className="ml-2 font-semibold text-black">{item.v}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Barras({ dados }: { dados: Contagem['dados'] }) {
  const items = CHAVES.map((k) => ({ k, v: dados[k], cor: CORES[k], label: LABELS[k] }));
  const max = Math.max(...items.map((i) => i.v), 1);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="flex h-52 items-end justify-center gap-4 sm:gap-6">
      {items.map((item) => {
        const pct = (item.v / max) * 100;
        return (
          <div key={item.k} className="flex w-10 flex-col items-center gap-2 sm:w-14" onMouseEnter={() => setHover(item.k)} onMouseLeave={() => setHover(null)}>
            <span className={`text-xs font-semibold ${hover === item.k ? 'text-black' : 'text-black/50'}`}>{item.v}</span>
            <div className="flex h-36 w-full items-end rounded-sm bg-black/[0.04]">
              <div className="w-full rounded-sm transition-all duration-300" style={{ height: `${Math.max(pct, item.v > 0 ? 8 : 2)}%`, background: item.cor, opacity: hover && hover !== item.k ? 0.35 : 1 }} />
            </div>
            <span className="text-[10px] font-medium text-black/45">{item.label.split(' ')[0]}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function CpnInicio() {
  const { fetchProtegido } = usePainelAuth();
  const [data, setData] = useState<Contagem | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function carregar() {
    setLoading(true);
    setErro(null);
    try {
      const res = await fetchProtegido('/api/v1/orcamentos/contagem');
      if (!res) return;
      if (!res.ok) throw new Error('erro');
      setData(await res.json());
    } catch {
      setErro('Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void carregar(); }, []);

  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-black/40">[início]</p>
      <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Olá</h1>
      <p className="mt-2 text-sm text-black/60">Resumo da caixa de orçamentos.</p>

      <div className="mt-8">
        <RevelacaoPainel pronto={!loading} variante="resumo">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: carregar }} />
          ) : data ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {([
                  ['Novos', data.dados.NOVO],
                  ['Em análise', data.dados.EM_TRATAMENTO],
                  ['Respondidos', data.dados.RESPONDIDO],
                  ['Lidos', data.dados.LIDO],
                  ['Arquivados', data.dados.ARQUIVADO],
                  ['Total', data.dados.TOTAL],
                ] as const).map(([label, value]) => (
                  <Link key={label} href="/cpn/orcamentos" className="rounded-sm border border-black/10 bg-white p-4 hover:border-rose-600/30">
                    <p className="text-xs font-semibold tracking-widest text-black/40">{label}</p>
                    <p className="mt-2 text-3xl font-extrabold text-black">{value}</p>
                  </Link>
                ))}
              </div>

              <div className="grid gap-6">
                <div className="rounded-sm border border-black/10 bg-white p-5">
                  <p className="text-xs font-semibold tracking-widest text-black/40">[distribuição]</p>
                  <p className="mt-2 text-sm font-semibold text-black">Estado dos pedidos</p>
                  <div className="mt-5"><Donut dados={data.dados} /></div>
                </div>
                <div className="rounded-sm border border-black/10 bg-white p-5">
                  <p className="text-xs font-semibold tracking-widest text-black/40">[volume]</p>
                  <p className="mt-2 text-sm font-semibold text-black">Pedidos por estado</p>
                  <div className="mt-5"><Barras dados={data.dados} /></div>
                </div>
              </div>
            </div>
          ) : null}
        </RevelacaoPainel>
      </div>
    </div>
  );
}
