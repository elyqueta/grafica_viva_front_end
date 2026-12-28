'use client';

import { useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { ModalAcao } from './ModalAcao';
import { EstadoMensagem } from './EstadoMensagem';
import { usePainelAuth } from '../lib/PainelAuthContext';
import { lerResposta } from '../lib/api';

export type Papel = 'ADMIN' | 'EDITOR';
export type Utilizador = { id: string; nome: string; email: string; papel: Papel; protegido?: boolean; podePublicar?: boolean };

export function ModalUtilizador({
  utilizador,
  onFechar,
  onGuardado,
}: {
  utilizador?: Utilizador | null;
  onFechar: () => void;
  onGuardado: (mensagem: string) => void;
}) {
  const { fetchProtegido } = usePainelAuth();
  const edicao = Boolean(utilizador);
  const [nome, setNome] = useState(utilizador?.nome ?? '');
  const [email, setEmail] = useState(utilizador?.email ?? '');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [papel, setPapel] = useState<Papel>(utilizador?.papel ?? 'EDITOR');
  const [erro, setErro] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setGuardando(true);
    try {
      if (!edicao) {
        await lerResposta(
          await fetchProtegido('/api/v1/utilizadores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, palavraPasse, papel }),
          }),
        );
        onGuardado('Utilizador criado com sucesso.');
      } else if (utilizador) {
        await lerResposta(
          await fetchProtegido(`/api/v1/utilizadores/${utilizador.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, papel }),
          }),
        );
        if (palavraPasse) {
          await lerResposta(
            await fetchProtegido(`/api/v1/utilizadores/${utilizador.id}/palavra-passe`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ palavraPasse }),
            }),
          );
        }
        onGuardado('Utilizador actualizado com sucesso.');
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível guardar o utilizador.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ModalAcao
      titulo={edicao ? 'Editar utilizador' : 'Novo utilizador'}
      descricao={edicao ? 'Altere os dados, o papel ou a palavra-passe.' : 'Crie um administrador ou editor para o painel.'}
      icone={<UserPlus className="h-5 w-5" aria-hidden="true" />}
      onFechar={onFechar}
    >
      <form onSubmit={submeter} className="space-y-4">
        {erro && <EstadoMensagem variante="erro" titulo="Não foi possível guardar" mensagem={erro} />}

        <label className="block">
          <span className="text-sm font-medium text-black/80">Nome</span>
          <input
            required
            minLength={2}
            maxLength={120}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
            className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-black/80">Email</span>
          <input
            required
            type="email"
            disabled={edicao}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600 disabled:opacity-60"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-black/80">Papel</span>
          <select
            value={papel}
            onChange={(e) => setPapel(e.target.value as Papel)}
            className="mt-1 w-full cursor-pointer rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600"
          >
            <option value="EDITOR">Editor</option>
            <option value="ADMIN">Administrador</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-black/80">
            {edicao ? 'Nova palavra-passe (opcional)' : 'Palavra-passe inicial'}
          </span>
          <input
            required={!edicao}
            minLength={8}
            maxLength={128}
            type="password"
            autoComplete={edicao ? 'new-password' : 'new-password'}
            value={palavraPasse}
            onChange={(e) => setPalavraPasse(e.target.value)}
            placeholder={edicao ? 'Deixe em branco para manter a actual' : 'Mínimo 8 caracteres'}
            className="mt-1 w-full rounded-sm border border-black/15 bg-amber-50/40 px-3 py-2.5 text-sm outline-none focus:border-rose-600"
          />
          {edicao && palavraPasse && (
            <span className="mt-1 block text-xs text-black/50">As sessões activas deste utilizador serão encerradas.</span>
          )}
        </label>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onFechar}
            className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
          >
            {guardando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {guardando ? 'A guardar...' : edicao ? 'Guardar alterações' : 'Criar utilizador'}
          </button>
        </div>
      </form>
    </ModalAcao>
  );
}
