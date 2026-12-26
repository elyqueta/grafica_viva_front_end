'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, FolderKanban, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';

type Artigo = { id: string; slug: string; titulo: string; tituloEn?: string | null; resumo: string; resumoEn?: string | null; data: string; dataEn?: string | null; imagem: string; categoria: string; categoriaEn?: string | null; corpo: string[]; corpoEn?: string[] | null; galeria: string[]; publicado: boolean };
type Projeto = { id: string; slug: string; cliente: string; titulo: string; tituloEn?: string | null; imagem: string; categoria: string; categoriaEn?: string | null; servicoId?: string | null; objectivo: string; objectivoEn?: string | null; solucao: string[]; solucaoEn?: string[] | null; galeria: string[]; publicado: boolean };

const artigoVazio = (): Artigo => ({ id: '', slug: '', titulo: '', tituloEn: '', resumo: '', resumoEn: '', data: '', dataEn: '', imagem: '', categoria: '', categoriaEn: '', corpo: [''], corpoEn: [], galeria: [''], publicado: true });
const projetoVazio = (): Projeto => ({ id: '', slug: '', cliente: '', titulo: '', tituloEn: '', imagem: '', categoria: '', categoriaEn: '', servicoId: '', objectivo: '', objectivoEn: '', solucao: [''], solucaoEn: [], galeria: [''], publicado: true });

function linhas(v: string) { return v.split('\n').map((s) => s.trim()).filter(Boolean); }
function texto(v?: string[] | null) { return (v ?? []).join('\n'); }

export default function ConteudosPage() {
  const { fetchProtegido } = usePainelAuth();
  const [tab, setTab] = useState<'artigos' | 'projetos'>('artigos');
  const [artigos, setArtigos] = useState<Artigo[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [aApagar, setAApagar] = useState<string | null>(null);
  const [editarArtigo, setEditarArtigo] = useState<Artigo | null>(null);
  const [editarProjeto, setEditarProjeto] = useState<Projeto | null>(null);

  async function carregar() {
    setLoading(true); setErro(null);
    try {
      const [aRes, pRes] = await Promise.all([fetchProtegido('/api/v1/conteudos/artigos'), fetchProtegido('/api/v1/conteudos/projetos')]);
      if (!aRes || !pRes) return;
      const a = await lerResposta<{ dados: Artigo[] }>(aRes);
      const p = await lerResposta<{ dados: Projeto[] }>(pRes);
      setArtigos(a.dados ?? []);
      setProjetos(p.dados ?? []);
    } catch { setErro('Não foi possível carregar os conteúdos.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void carregar(); }, []);

  async function guardarArtigo() {
    if (!editarArtigo) return;
    setAGuardar(true);
    try {
      const novo = !editarArtigo.id;
      const url = novo ? '/api/v1/conteudos/artigos' : `/api/v1/conteudos/artigos/${editarArtigo.id}`;
      await lerResposta(await fetchProtegido(url, { method: novo ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...editarArtigo, tituloEn: editarArtigo.tituloEn || undefined, resumoEn: editarArtigo.resumoEn || undefined, dataEn: editarArtigo.dataEn || undefined, categoriaEn: editarArtigo.categoriaEn || undefined, corpoEn: editarArtigo.corpoEn?.length ? editarArtigo.corpoEn : undefined, galeria: editarArtigo.galeria }) }));
      setEditarArtigo(null); await carregar(); setFeedback({ ok: true, msg: novo ? 'Artigo criado com sucesso.' : 'Artigo actualizado com sucesso.' });
    } catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível guardar o artigo.' }); }
    finally { setAGuardar(false); }
  }

  async function apagarArtigo(id: string) {
    setAApagar(id);
    try { await lerResposta(await fetchProtegido(`/api/v1/conteudos/artigos/${id}`, { method: 'DELETE' })); await carregar(); setFeedback({ ok: true, msg: 'Artigo apagado.' }); }
    catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível apagar.' }); }
    finally { setAApagar(null); }
  }

  async function guardarProjeto() {
    if (!editarProjeto) return;
    setAGuardar(true);
    try {
      const novo = !editarProjeto.id;
      const url = novo ? '/api/v1/conteudos/projetos' : `/api/v1/conteudos/projetos/${editarProjeto.id}`;
      await lerResposta(await fetchProtegido(url, { method: novo ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...editarProjeto, tituloEn: editarProjeto.tituloEn || undefined, categoriaEn: editarProjeto.categoriaEn || undefined, servicoId: editarProjeto.servicoId || undefined, objectivoEn: editarProjeto.objectivoEn || undefined, solucaoEn: editarProjeto.solucaoEn?.length ? editarProjeto.solucaoEn : undefined, galeria: editarProjeto.galeria }) }));
      setEditarProjeto(null); await carregar(); setFeedback({ ok: true, msg: novo ? 'Projecto criado com sucesso.' : 'Projecto actualizado com sucesso.' });
    } catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível guardar o projecto.' }); }
    finally { setAGuardar(false); }
  }

  async function apagarProjeto(id: string) {
    setAApagar(id);
    try { await lerResposta(await fetchProtegido(`/api/v1/conteudos/projetos/${id}`, { method: 'DELETE' })); await carregar(); setFeedback({ ok: true, msg: 'Projecto apagado.' }); }
    catch (e) { setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível apagar.' }); }
    finally { setAApagar(null); }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[conteúdos]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Conteúdos do site</h1>
          <p className="mt-2 text-sm text-black/60">Gerir artigos do blog e projectos do portfólio.</p>
        </div>
        <button type="button" onClick={() => (tab === 'artigos' ? setEditarArtigo(artigoVazio()) : setEditarProjeto(projetoVazio()))} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
          <Plus className="h-4 w-4" aria-hidden="true" /> {tab === 'artigos' ? 'Novo artigo' : 'Novo projecto'}
        </button>
      </div>

      <div className="mt-6 flex gap-2">
        <button type="button" onClick={() => setTab('artigos')} className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === 'artigos' ? 'bg-rose-600 text-white' : 'border border-black/15 text-black/70 hover:bg-black/5'}`}><FileText className="h-4 w-4" aria-hidden="true" /> Artigos</button>
        <button type="button" onClick={() => setTab('projetos')} className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === 'projetos' ? 'bg-rose-600 text-white' : 'border border-black/15 text-black/70 hover:bg-black/5'}`}><FolderKanban className="h-4 w-4" aria-hidden="true" /> Projectos</button>
      </div>

      {feedback && (
        <ModalAcao titulo={feedback.ok ? 'Acção concluída' : 'Não foi possível concluir'} descricao={feedback.ok ? 'A alteração foi guardada.' : 'Verifique a mensagem abaixo.'} icone={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setFeedback(null)}>
          <EstadoMensagem variante={feedback.ok ? 'sucesso' : 'erro'} titulo={feedback.ok ? 'Tudo certo' : 'Ocorreu um problema'} mensagem={feedback.msg} />
          <div className="mt-6 flex justify-end"><button type="button" onClick={() => setFeedback(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button></div>
        </ModalAcao>
      )}

      <div className="mt-6">
        <RevelacaoPainel pronto={!loading} variante="tabela">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: () => void carregar() }} />
          ) : tab === 'artigos' ? (
            artigos.length === 0 ? <EstadoMensagem variante="info" titulo="Sem artigos" mensagem="Crie o primeiro artigo do blog." layout="centro" /> : (
              <div className="max-w-full overflow-x-auto rounded-sm border border-black/10 bg-white">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-black/10 bg-amber-50/60 text-black/60"><tr><th className="whitespace-nowrap px-4 py-3 font-semibold">Título</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Categoria</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Estado</th><th className="px-4 py-3"></th></tr></thead>
                  <tbody>
                    {artigos.map((a) => (
                      <tr key={a.id} className="border-b border-black/5 last:border-0">
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-black">{a.titulo}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-black/70">{a.categoria}</td>
                        <td className="whitespace-nowrap px-4 py-3"><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${a.publicado ? 'bg-emerald-50 text-emerald-700' : 'bg-black/5 text-black/55'}`}>{a.publicado ? 'Publicado' : 'Rascunho'}</span></td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditarArtigo({ ...a, corpo: Array.isArray(a.corpo) ? a.corpo : [], corpoEn: Array.isArray(a.corpoEn) ? a.corpoEn : [], galeria: Array.isArray(a.galeria) ? a.galeria : [] })} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-medium text-black/70 hover:bg-black/5"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                            <button type="button" onClick={() => void apagarArtigo(a.id)} disabled={aApagar === a.id} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" /> {aApagar === a.id ? '...' : 'Apagar'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            projetos.length === 0 ? <EstadoMensagem variante="info" titulo="Sem projectos" mensagem="Crie o primeiro projecto do portfólio." layout="centro" /> : (
              <div className="max-w-full overflow-x-auto rounded-sm border border-black/10 bg-white">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-black/10 bg-amber-50/60 text-black/60"><tr><th className="whitespace-nowrap px-4 py-3 font-semibold">Cliente</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Título</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Estado</th><th className="px-4 py-3"></th></tr></thead>
                  <tbody>
                    {projetos.map((p) => (
                      <tr key={p.id} className="border-b border-black/5 last:border-0">
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-black">{p.cliente}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-black/70">{p.titulo}</td>
                        <td className="whitespace-nowrap px-4 py-3"><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${p.publicado ? 'bg-emerald-50 text-emerald-700' : 'bg-black/5 text-black/55'}`}>{p.publicado ? 'Publicado' : 'Rascunho'}</span></td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditarProjeto({ ...p, solucao: Array.isArray(p.solucao) ? p.solucao : [], solucaoEn: Array.isArray(p.solucaoEn) ? p.solucaoEn : [], galeria: Array.isArray(p.galeria) ? p.galeria : [] })} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-medium text-black/70 hover:bg-black/5"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                            <button type="button" onClick={() => void apagarProjeto(p.id)} disabled={aApagar === p.id} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" /> {aApagar === p.id ? '...' : 'Apagar'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </RevelacaoPainel>
      </div>

      {editarArtigo && (
        <ModalAcao titulo={editarArtigo.id ? 'Editar artigo' : 'Novo artigo'} descricao="Preencha os campos do artigo." icone={<FileText className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarArtigo(null)}>
          <div className="grid gap-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-xs font-semibold text-black/55">Slug *</span><input value={editarArtigo.slug} onChange={(e) => setEditarArtigo({ ...editarArtigo, slug: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
              <label className="block"><span className="text-xs font-semibold text-black/55">Data *</span><input value={editarArtigo.data} onChange={(e) => setEditarArtigo({ ...editarArtigo, data: e.target.value })} placeholder="jan 2026" className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            </div>
            <label className="block"><span className="text-xs font-semibold text-black/55">Título *</span><input value={editarArtigo.titulo} onChange={(e) => setEditarArtigo({ ...editarArtigo, titulo: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Título (EN)</span><input value={editarArtigo.tituloEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, tituloEn: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Resumo *</span><textarea value={editarArtigo.resumo} onChange={(e) => setEditarArtigo({ ...editarArtigo, resumo: e.target.value })} rows={2} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Resumo (EN)</span><textarea value={editarArtigo.resumoEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, resumoEn: e.target.value })} rows={2} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-xs font-semibold text-black/55">Categoria *</span><input value={editarArtigo.categoria} onChange={(e) => setEditarArtigo({ ...editarArtigo, categoria: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
              <label className="block"><span className="text-xs font-semibold text-black/55">Categoria (EN)</span><input value={editarArtigo.categoriaEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, categoriaEn: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            </div>
            <label className="block"><span className="text-xs font-semibold text-black/55">Imagem (URL) *</span><input value={editarArtigo.imagem} onChange={(e) => setEditarArtigo({ ...editarArtigo, imagem: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Corpo (um parágrafo por linha) *</span><textarea value={texto(editarArtigo.corpo)} onChange={(e) => setEditarArtigo({ ...editarArtigo, corpo: linhas(e.target.value) })} rows={5} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Corpo (EN, um parágrafo por linha)</span><textarea value={texto(editarArtigo.corpoEn)} onChange={(e) => setEditarArtigo({ ...editarArtigo, corpoEn: linhas(e.target.value) })} rows={4} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Galeria (um URL por linha)</span><textarea value={texto(editarArtigo.galeria)} onChange={(e) => setEditarArtigo({ ...editarArtigo, galeria: linhas(e.target.value) })} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarArtigo.publicado} onChange={(e) => setEditarArtigo({ ...editarArtigo, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarArtigo(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardarArtigo()} disabled={aGuardar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {editarProjeto && (
        <ModalAcao titulo={editarProjeto.id ? 'Editar projecto' : 'Novo projecto'} descricao="Preencha os campos do projecto." icone={<FolderKanban className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarProjeto(null)}>
          <div className="grid gap-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-xs font-semibold text-black/55">Slug *</span><input value={editarProjeto.slug} onChange={(e) => setEditarProjeto({ ...editarProjeto, slug: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
              <label className="block"><span className="text-xs font-semibold text-black/55">Cliente *</span><input value={editarProjeto.cliente} onChange={(e) => setEditarProjeto({ ...editarProjeto, cliente: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            </div>
            <label className="block"><span className="text-xs font-semibold text-black/55">Título *</span><input value={editarProjeto.titulo} onChange={(e) => setEditarProjeto({ ...editarProjeto, titulo: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-xs font-semibold text-black/55">Categoria *</span><input value={editarProjeto.categoria} onChange={(e) => setEditarProjeto({ ...editarProjeto, categoria: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
              <label className="block"><span className="text-xs font-semibold text-black/55">Imagem (URL) *</span><input value={editarProjeto.imagem} onChange={(e) => setEditarProjeto({ ...editarProjeto, imagem: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            </div>
            <label className="block"><span className="text-xs font-semibold text-black/55">Título (EN)</span><input value={editarProjeto.tituloEn ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, tituloEn: e.target.value })} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Objectivo *</span><textarea value={editarProjeto.objectivo} onChange={(e) => setEditarProjeto({ ...editarProjeto, objectivo: e.target.value })} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Objectivo (EN)</span><textarea value={editarProjeto.objectivoEn ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, objectivoEn: e.target.value })} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Solução (um ponto por linha) *</span><textarea value={texto(editarProjeto.solucao)} onChange={(e) => setEditarProjeto({ ...editarProjeto, solucao: linhas(e.target.value) })} rows={4} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Solução (EN, um ponto por linha)</span><textarea value={texto(editarProjeto.solucaoEn)} onChange={(e) => setEditarProjeto({ ...editarProjeto, solucaoEn: linhas(e.target.value) })} rows={4} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="block"><span className="text-xs font-semibold text-black/55">Galeria (um URL por linha)</span><textarea value={texto(editarProjeto.galeria)} onChange={(e) => setEditarProjeto({ ...editarProjeto, galeria: linhas(e.target.value) })} rows={3} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" /></label>
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarProjeto.publicado} onChange={(e) => setEditarProjeto({ ...editarProjeto, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarProjeto(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardarProjeto()} disabled={aGuardar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}
    </div>
  );
}
