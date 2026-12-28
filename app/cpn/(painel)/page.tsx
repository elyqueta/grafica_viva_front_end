'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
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
          <div key={item.k} className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:w-14 sm:flex-none" onMouseEnter={() => setHover(item.k)} onMouseLeave={() => setHover(null)}>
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

type ListaConteudos = { dados: Array<{ publicado: boolean }> };
type ResumoEditor = { artigos: number; artigosPublicados: number; projectos: number; projectosPublicados: number; servicos: number; parceiros: number; textos: number };

export default function CpnInicio() {
  const { fetchProtegido, papel, nome } = usePainelAuth();
  const nomeCurto = (nome ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ');
  const [data, setData] = useState<Contagem | null>(null);
  const [resumo, setResumo] = useState<ResumoEditor | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const eEditor = papel === 'EDITOR';

  async function carregar() {
    setLoading(true);
    setErro(null);
    try {
      const [oRes, conteudosRes] = await Promise.all([
        fetchProtegido('/api/v1/orcamentos/contagem'),
        eEditor ? Promise.all([
          fetchProtegido('/api/v1/conteudos/artigos'),
          fetchProtegido('/api/v1/conteudos/projetos'),
          fetchProtegido('/api/v1/conteudos/servicos'),
          fetchProtegido('/api/v1/conteudos/parceiros'),
          fetchProtegido('/api/v1/conteudos/textos'),
        ]) : Promise.resolve(null),
      ]);

      if (oRes?.ok) setData(await oRes.json());

      if (conteudosRes) {
        const [aRes, pRes, sRes, paRes, tRes] = conteudosRes;
        if (!aRes || !pRes || !sRes || !paRes || !tRes || !aRes.ok || !pRes.ok || !sRes.ok || !paRes.ok || !tRes.ok) throw new Error('erro');
        const [a, p, s, pa, t] = await Promise.all([
          aRes.json() as Promise<ListaConteudos>,
          pRes.json() as Promise<ListaConteudos>,
          sRes.json() as Promise<ListaConteudos>,
          paRes.json() as Promise<ListaConteudos>,
          tRes.json() as Promise<ListaConteudos>,
        ]);
        const artigos = a.dados ?? [];
        const projectos = p.dados ?? [];
        setResumo({
          artigos: artigos.length,
          artigosPublicados: artigos.filter((x) => x.publicado).length,
          projectos: projectos.length,
          projectosPublicados: projectos.filter((x) => x.publicado).length,
          servicos: (s.dados ?? []).length,
          parceiros: (pa.dados ?? []).length,
          textos: (t.dados ?? []).length,
        });
      }
    } catch {
      setErro('Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void carregar(); }, [eEditor]);

  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-black/40">[início]</p>
      <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">{nomeCurto ? `Olá, ${nomeCurto}` : 'Olá'}</h1>
      <p className="mt-2 text-sm text-black/60">{eEditor ? 'Resumo dos conteúdos e pedidos de orçamento.' : 'Resumo da caixa de orçamentos.'}</p>

      <div className="mt-8">
        <RevelacaoPainel pronto={!loading} variante="resumo">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: carregar }} />
          ) : eEditor ? (
            <div className="space-y-6">
              {data && (
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-black">Pedidos de orçamento</p>
                    <Link href="/cpn/orcamentos" className="text-sm font-semibold text-rose-700 hover:text-rose-800">Ver pedidos</Link>
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {([
                      ['Novos', data.dados.NOVO],
                      ['Em análise', data.dados.EM_TRATAMENTO],
                      ['Respondidos', data.dados.RESPONDIDO],
                      ['Total', data.dados.TOTAL],
                    ] as const).map(([label, value]) => (
                      <Link key={label} href="/cpn/orcamentos" className="rounded-sm border border-black/10 bg-white p-4 hover:border-rose-600/30">
                        <p className="text-xs font-semibold tracking-widest text-black/40">{label}</p>
                        <p className="mt-2 text-3xl font-extrabold text-black">{value}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {resumo && (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {([
                      ['Artigos', resumo.artigos],
                      ['Artigos publicados', resumo.artigosPublicados],
                      ['Projectos', resumo.projectos],
                      ['Projectos publicados', resumo.projectosPublicados],
                      ['Serviços', resumo.servicos],
                      ['Parceiros', resumo.parceiros],
                    ] as const).map(([label, value]) => (
                      <Link key={label} href="/cpn/conteudos" className="rounded-sm border border-black/10 bg-white p-4 hover:border-rose-600/30">
                        <p className="text-xs font-semibold tracking-widest text-black/40">{label}</p>
                        <p className="mt-2 text-3xl font-extrabold text-black">{value}</p>
                      </Link>
                    ))}
                  </div>
                  <div className="rounded-sm border border-black/10 bg-white px-6 py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/10 text-rose-600">
                      <FileText className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-base font-semibold text-black">Gerir conteúdos do site</p>
                    <p className="mx-auto mt-2 max-w-md text-sm text-black/60">Cria, edita e publica artigos, projectos, serviços, parceiros e textos institucionais do site.</p>
                    <Link href="/cpn/conteudos" className="mt-6 inline-flex rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Abrir conteúdos</Link>
                  </div>
                </>
              )}
            </div>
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
                <div className="min-w-0 overflow-hidden rounded-sm border border-black/10 bg-white p-4 sm:p-5">
                  <p className="text-xs font-semibold tracking-widest text-black/40">[distribuição]</p>
                  <p className="mt-2 text-sm font-semibold text-black">Estado dos pedidos</p>
                  <div className="mt-5 min-w-0"><Donut dados={data.dados} /></div>
                </div>
                <div className="min-w-0 overflow-hidden rounded-sm border border-black/10 bg-white p-4 sm:p-5">
                  <p className="text-xs font-semibold tracking-widest text-black/40">[volume]</p>
                  <p className="mt-2 text-sm font-semibold text-black">Pedidos por estado</p>
                  <div className="mt-5 min-w-0"><Barras dados={data.dados} /></div>
                </div>
              </div>
            </div>
          ) : null}
        </RevelacaoPainel>
      </div>
    </div>
  );
}
