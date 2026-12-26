'use client';

import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { usePainelAuth } from '../../lib/PainelAuthContext';

type Item = {
  id: string;
  action: string;
  createdAt: string;
  ip: string | null;
  userId: string | null;
  utilizador: { nome: string; email: string } | null;
};

function papelLegivel(valor: string): string {
  return valor.trim().toUpperCase() === 'ADMIN' ? 'administrador' : 'editor';
}

function descreverActividade(action: string): { titulo: string; detalhe: string } {
  const [prefixoBruto, ...resto] = action.split(':');
  const prefixo = prefixoBruto.trim();
  const bruto = resto.join(':').trim();
  const partes = bruto.split(',').map((p) => p.trim()).filter(Boolean);
  const email = partes[0] ?? '';
  const papel = partes[1] ?? '';

  switch (prefixo) {
    case 'UTILIZADOR_CRIAR':
      return {
        titulo: 'Utilizador criado',
        detalhe: email ? `Cadastrou ${papel ? `o ${papelLegivel(papel)}` : 'o utilizador'} ${email}.` : 'Cadastrou um novo utilizador.',
      };
    case 'UTILIZADOR_ACTUALIZAR':
      return {
        titulo: papel.toUpperCase() === 'ADMIN' ? 'Utilizador promovido a administrador' : papel.toUpperCase() === 'EDITOR' ? 'Utilizador definido como editor' : 'Utilizador actualizado',
        detalhe: email
          ? papel
            ? `Definiu ${email} como ${papelLegivel(papel)}.`
            : `Actualizou os dados de ${email}.`
          : 'Actualizou os dados de um utilizador.',
      };
    case 'UTILIZADOR_PALAVRA_PASSE':
      return {
        titulo: 'Palavra-passe redefinida',
        detalhe: email ? `Redefiniu a palavra-passe de ${email}.` : 'Redefiniu a palavra-passe de um utilizador.',
      };
    case 'UTILIZADOR_APAGAR':
      return {
        titulo: 'Utilizador removido',
        detalhe: email ? `Removeu o utilizador ${email} da equipa.` : 'Removeu um utilizador da equipa.',
      };
    case 'ORCAMENTO_ESTADO':
      return { titulo: 'Estado do orçamento actualizado', detalhe: bruto ? `Actualizou o orçamento: ${bruto}.` : 'Actualizou o estado de um orçamento.' };
    case 'ORCAMENTO_APAGAR':
      return { titulo: 'Orçamento apagado', detalhe: bruto ? `Apagou o orçamento: ${bruto}.` : 'Apagou um orçamento.' };
    case 'CONTEUDO_ARTIGO_CRIADO':
    case 'CONTEUDO_ARTIGO_ACTUALIZADO':
    case 'CONTEUDO_ARTIGO_APAGADO':
    case 'CONTEUDO_PROJETO_CRIADO':
    case 'CONTEUDO_PROJETO_ACTUALIZADO':
    case 'CONTEUDO_PROJETO_APAGADO':
    case 'CONTEUDO_SERVICO_CRIADO':
    case 'CONTEUDO_SERVICO_ACTUALIZADO':
    case 'CONTEUDO_SERVICO_APAGADO':
    case 'CONTEUDO_PARCEIRO_CRIADO':
    case 'CONTEUDO_PARCEIRO_ACTUALIZADO':
    case 'CONTEUDO_PARCEIRO_APAGADO':
    case 'CONTEUDO_TEXTO_CRIADO':
    case 'CONTEUDO_TEXTO_ACTUALIZADO':
    case 'CONTEUDO_TEXTO_APAGADO': {
      const acao = prefixo.toLowerCase().includes('criado') ? 'Criou'
        : prefixo.toLowerCase().includes('actualizado') ? 'Actualizou' : 'Apagou';
      const tipo = prefixo.includes('ARTIGO') ? 'artigo'
        : prefixo.includes('PROJETO') ? 'projecto'
        : prefixo.includes('SERVICO') ? 'serviço'
        : prefixo.includes('PARCEIRO') ? 'parceiro' : 'texto';
      const nome = bruto.split(':').slice(1).join(':').trim() || bruto.split(':')[0];
      return {
        titulo: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} ${acao.toLowerCase()}`,
        detalhe: nome ? `${acao} o ${tipo} "${nome}".` : `${acao} um ${tipo}.`,
      };
    }
    default:
      return {
        titulo: prefixo.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
        detalhe: bruto || action,
      };
  }
}

function formatarData(valor: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(valor));
}

export default function ActividadePage() {
  const { fetchProtegido, papel } = usePainelAuth();
  const eEditor = papel === 'EDITOR';
  const [items, setItems] = useState<Item[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [seleccionado, setSeleccionado] = useState<Item | null>(null);

  async function carregar() {
    setLoading(true);
    setErro(null);
    try {
      const res = await fetchProtegido('/api/v1/actividade');
      if (!res) return;
      if (res.status === 403) { setErro('Sem permissão para ver a actividade.'); return; }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems(data.dados ?? []);
    } catch {
      setErro('Não foi possível carregar a actividade.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void carregar(); }, []);

  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-black/40">[actividade]</p>
      <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Actividade</h1>
      <p className="mt-2 text-sm text-black/60">{eEditor ? 'Registo das alterações que fez aos conteúdos do site.' : 'Registo de acções no painel.'}</p>
      <div className="mt-8">
        <RevelacaoPainel pronto={!loading} variante="lista">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: carregar }} />
          ) : items.length === 0 ? (
            <EstadoMensagem variante="info" titulo="Sem actividade" mensagem={eEditor ? 'Ainda não editou nenhum conteúdo.' : 'Ainda não há registos de actividade.'} layout="centro" />
          ) : (
            <div className="rounded-sm border border-black/10 bg-white">
              <ul className="divide-y divide-black/5">
                {items.map((item) => {
                  const info = descreverActividade(item.action);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSeleccionado(item)}
                        className="flex w-full cursor-pointer flex-col gap-2 px-4 py-4 text-left transition-colors hover:bg-amber-50/60 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold leading-5 text-black">{info.titulo}</p>
                          <p className="mt-1 text-xs font-medium text-black/60">
                            {item.utilizador?.nome ?? 'Utilizador desconhecido'}
                          </p>
                          {info.detalhe && (
                            <p className="mt-1 text-xs leading-5 text-black/50">{info.detalhe}</p>
                          )}
                        </div>
                        <span className="shrink-0 text-[11px] leading-5 text-black/40 sm:pt-0.5 sm:text-right">
                          {formatarData(item.createdAt)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </RevelacaoPainel>
      </div>

      {seleccionado && (() => {
        const info = descreverActividade(seleccionado.action);
        return (
          <ModalAcao
            titulo={info.titulo}
            descricao="Detalhes do registo de actividade."
            icone={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            onFechar={() => setSeleccionado(null)}
          >
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold tracking-wide text-black/40">Quem fez</dt>
                <dd className="mt-1 text-black">
                  {seleccionado.utilizador?.nome ?? 'Utilizador desconhecido'}
                  {seleccionado.utilizador?.email ? (
                    <span className="text-black/50"> ({seleccionado.utilizador.email})</span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wide text-black/40">Quando</dt>
                <dd className="mt-1 text-black">{formatarData(seleccionado.createdAt)}</dd>
              </div>
              {info.detalhe && (
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-black/40">O que foi feito</dt>
                  <dd className="mt-1 text-black">{info.detalhe}</dd>
                </div>
              )}
              {seleccionado.ip && (
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-black/40">Endereço IP</dt>
                  <dd className="mt-1 text-black/70">{seleccionado.ip}</dd>
                </div>
              )}
            </dl>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSeleccionado(null)}
                className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5"
              >
                Fechar
              </button>
            </div>
          </ModalAcao>
        );
      })()}
    </div>
  );
}
