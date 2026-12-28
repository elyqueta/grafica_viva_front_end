'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, BriefcaseBusiness, CheckCircle2, FileText, FolderKanban, Handshake, ImagePlus, Loader2, Pencil, Plus, Search, Trash2, Type, UploadCloud, X } from 'lucide-react';
import { EstadoMensagem } from '../../components/EstadoMensagem';
import { RevelacaoPainel } from '../../components/EsqueletoPainel';
import { ModalAcao } from '../../components/ModalAcao';
import { UploadImagens } from '../../components/UploadImagens';
import { usePainelAuth } from '../../lib/PainelAuthContext';
import { lerResposta } from '../../lib/api';
import { ToastPainel } from '../../components/ToastPainel';

type Artigo = { id: string; slug: string; titulo: string; tituloEn?: string | null; resumo: string; resumoEn?: string | null; data: string; dataEn?: string | null; imagem: string; categoria: string; categoriaEn?: string | null; corpo: string[]; corpoEn?: string[] | null; galeria: string[]; publicado: boolean };
type Projeto = { id: string; slug: string; cliente: string; titulo: string; tituloEn?: string | null; imagem: string; categoria: string; categoriaEn?: string | null; servicoId?: string | null; objectivo: string; objectivoEn?: string | null; solucao: string[]; solucaoEn?: string[] | null; galeria: string[]; publicado: boolean };
type Servico = { id: string; slug: string; numero: string; titulo: string; tituloEn?: string | null; categoria: string; categoriaEn?: string | null; descricao: string; descricaoEn?: string | null; itens: string[]; itensEn?: string[] | null; acento: string; imagem: string; href: string; needTitle: string; needTitleEn?: string | null; needCategory: string; needCategoryEn?: string | null; serviceTitle: string; serviceTitleEn?: string | null; subtitulo: string; publicado: boolean };
type Parceiro = { id: string; slug: string; nome: string; logo: string; url: string; categoria: string; categoriaEn?: string | null; descricao: string; descricaoEn?: string | null; contactEmail: string; contactPhone: string; publicado: boolean };
type TextoPagina = { id: string; chave: string; pagina: string; titulo: string; texto?: string | null; textoEn?: string | null; imagem?: string | null; publicado: boolean };
type Tab = 'artigos' | 'projetos' | 'servicos' | 'parceiros';
type Confirmar = { tipo: Tab | 'textos'; id: string; titulo: string };

const acentos = ['bg-violet-500', 'bg-sky-500', 'bg-rose-500', 'bg-pink-400', 'bg-orange-500', 'bg-amber-500'];

const artigoVazio = (): Artigo => ({ id: '', slug: '', titulo: '', tituloEn: '', resumo: '', resumoEn: '', data: hojeIso(), dataEn: dataCurta(hojeIso(), 'en'), imagem: '', categoria: '', categoriaEn: '', corpo: [''], corpoEn: [], galeria: [''], publicado: true });
const projetoVazio = (): Projeto => ({ id: '', slug: '', cliente: '', titulo: '', tituloEn: '', imagem: '', categoria: '', categoriaEn: '', servicoId: '', objectivo: '', objectivoEn: '', solucao: [''], solucaoEn: [], galeria: [''], publicado: true });
const servicoVazio = (numero: string): Servico => ({ id: '', slug: '', numero, titulo: '', tituloEn: '', categoria: '', categoriaEn: '', descricao: '', descricaoEn: '', itens: [''], itensEn: [], acento: 'bg-violet-500', imagem: '', href: '', needTitle: '', needTitleEn: '', needCategory: '', needCategoryEn: '', serviceTitle: '', serviceTitleEn: '', subtitulo: '', publicado: true });
const parceiroVazio = (): Parceiro => ({ id: '', slug: '', nome: '', logo: '', url: '', categoria: '', categoriaEn: '', descricao: '', descricaoEn: '', contactEmail: '', contactPhone: '', publicado: true });
const textoVazio = (): TextoPagina => ({ id: '', chave: '', pagina: 'home', titulo: '', texto: '', textoEn: '', imagem: '', publicado: true });

function linhas(v: string) { return v.split('\n').map((s) => s.trim()).filter(Boolean); }
function texto(v?: string[] | null) { return (v ?? []).join('\n'); }

function slugificar(v: string) {
  return v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const MESES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dataCurta(iso: string, idioma: 'pt' | 'en'): string {
  const [ano, mes] = iso.split('-').map(Number);
  if (!ano || !mes || mes < 1 || mes > 12) return '';
  return `${(idioma === 'pt' ? MESES_PT : MESES_EN)[mes - 1]} ${ano}`;
}

function hojeIso(): string {
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
}

function dataParaCalendario(valor: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
  const [mes, ano] = valor.trim().toLowerCase().split(/\s+/);
  const idx = MESES_PT.indexOf(mes.replace(/\./g, ''));
  if (idx >= 0 && /^\d{4}$/.test(ano ?? '')) return `${ano}-${String(idx + 1).padStart(2, '0')}-01`;
  return hojeIso();
}

function validarUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

type ErroCampo = { campo: string; mensagem: string };

function validarSlug(slug: string): ErroCampo | null {
  return slugificar(slug) !== slug.trim() ? { campo: 'slug', mensagem: 'O slug deve usar apenas letras sem acento, números e hífen.' } : null;
}

function validarArtigo(a: Artigo): ErroCampo | null {
  return validarSlug(a.slug)
    || (!a.titulo.trim() ? { campo: 'titulo', mensagem: 'Indique o título do artigo.' } : null)
    || (!a.resumo.trim() ? { campo: 'resumo', mensagem: 'Indique o resumo do artigo.' } : null)
    || (!a.data.trim() ? { campo: 'data', mensagem: 'Indique a data do artigo.' } : null)
    || (!a.categoria.trim() ? { campo: 'categoria', mensagem: 'Indique a categoria do artigo.' } : null)
    || (!a.imagem.trim() || !validarUrl(a.imagem.trim()) ? { campo: 'imagem', mensagem: 'Indique um URL válido para a imagem.' } : null)
    || (a.corpo.filter(Boolean).length === 0 ? { campo: 'corpo', mensagem: 'Escreva pelo menos um parágrafo no corpo.' } : null);
}

function validarProjeto(p: Projeto): ErroCampo | null {
  return validarSlug(p.slug)
    || (!p.cliente.trim() ? { campo: 'cliente', mensagem: 'Indique o cliente do projecto.' } : null)
    || (!p.titulo.trim() ? { campo: 'titulo', mensagem: 'Indique o título do projecto.' } : null)
    || (!p.categoria.trim() ? { campo: 'categoria', mensagem: 'Indique a categoria do projecto.' } : null)
    || (!p.imagem.trim() || !validarUrl(p.imagem.trim()) ? { campo: 'imagem', mensagem: 'Indique um URL válido para a imagem.' } : null)
    || (!p.objectivo.trim() ? { campo: 'objectivo', mensagem: 'Indique o objectivo do projecto.' } : null)
    || (p.solucao.filter(Boolean).length === 0 ? { campo: 'solucao', mensagem: 'Descreva pelo menos um ponto da solução.' } : null);
}

function validarServico(s: Servico): ErroCampo | null {
  return validarSlug(s.slug)
    || (!s.numero.trim() ? { campo: 'numero', mensagem: 'Indique o número do serviço.' } : null)
    || (!s.titulo.trim() ? { campo: 'titulo', mensagem: 'Indique o título do serviço.' } : null)
    || (!s.categoria.trim() ? { campo: 'categoria', mensagem: 'Indique a categoria do serviço.' } : null)
    || (!s.descricao.trim() ? { campo: 'descricao', mensagem: 'Indique a descrição do serviço.' } : null)
    || (s.itens.filter(Boolean).length === 0 ? { campo: 'itens', mensagem: 'Indique pelo menos um item do serviço.' } : null)
    || (!s.imagem.trim() || !validarUrl(s.imagem.trim()) ? { campo: 'imagem', mensagem: 'Indique um URL válido para a imagem.' } : null)
    || (!s.needTitle.trim() ? { campo: 'needTitle', mensagem: 'Indique o título da secção de necessidades.' } : null)
    || (!s.needCategory.trim() ? { campo: 'needCategory', mensagem: 'Indique a categoria da secção de necessidades.' } : null)
    || (!s.serviceTitle.trim() ? { campo: 'serviceTitle', mensagem: 'Indique o título da secção de serviço.' } : null)
    || (!s.subtitulo.trim() ? { campo: 'subtitulo', mensagem: 'Indique o subtítulo do serviço.' } : null);
}

function validarParceiro(p: Parceiro): ErroCampo | null {
  return validarSlug(p.slug)
    || (!p.nome.trim() ? { campo: 'nome', mensagem: 'Indique o nome do parceiro.' } : null)
    || (!p.logo.trim() || !validarUrl(p.logo.trim()) ? { campo: 'logo', mensagem: 'Indique um URL válido para o logótipo.' } : null)
    || (!p.url.trim() || !validarUrl(p.url.trim()) ? { campo: 'url', mensagem: 'Indique um URL válido para o site do parceiro.' } : null)
    || (!p.categoria.trim() ? { campo: 'categoria', mensagem: 'Indique a categoria do parceiro.' } : null)
    || (!p.descricao.trim() ? { campo: 'descricao', mensagem: 'Indique a descrição do parceiro.' } : null)
    || (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contactEmail.trim()) ? { campo: 'contactEmail', mensagem: 'Indique um email de contacto válido.' } : null)
    || (p.contactPhone.trim().length < 5 ? { campo: 'contactPhone', mensagem: 'Indique o telefone de contacto.' } : null);
}

function validarTexto(t: TextoPagina): ErroCampo | null {
  return (!/^[a-z0-9]+(?:\.[a-zA-Z0-9_]+)*$/.test(t.chave.trim()) ? { campo: 'chave', mensagem: 'A chave deve usar letras sem acento, números e pontos.' } : null)
    || (!t.pagina.trim() ? { campo: 'pagina', mensagem: 'Indique a página.' } : null)
    || (!t.titulo.trim() ? { campo: 'titulo', mensagem: 'Indique um rótulo para o texto.' } : null)
    || (!t.texto?.trim() && !t.textoEn?.trim() ? { campo: 'texto', mensagem: 'Escreva o texto em português ou em inglês.' } : null)
    || (t.imagem?.trim() && !validarUrl(t.imagem.trim()) ? { campo: 'imagem', mensagem: 'Indique um URL válido para a imagem.' } : null);
}

function PrevisaoImagem({ url, alt, aoRemover, aoVer }: { url: string; alt: string; aoRemover?: () => void; aoVer?: (url: string) => void }) {
  if (!url.trim() || !validarUrl(url.trim())) return null;
  const src = url.trim();
  return (
    <div className="relative mt-2 h-28 w-full overflow-hidden rounded-sm border border-black/10 bg-amber-50">
      <button type="button" onClick={() => aoVer?.(src)} className="absolute inset-0 cursor-pointer" aria-label="Abrir imagem">
        <Image src={src} alt={alt} fill sizes="(max-width: 640px) 100vw, 480px" unoptimized className="object-cover" />
      </button>
      {aoRemover && (
        <button type="button" onClick={aoRemover} className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black" aria-label="Remover imagem" title="Remover imagem">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function ImagemPrincipalEditor({ url, alt, aoAlterar, aoRemover, objectFit = 'cover' }: { url: string; alt: string; aoAlterar: (url: string) => void; aoRemover: () => void; objectFit?: 'cover' | 'contain' }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastar, setArrastar] = useState(false);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const src = url.trim();

  function enviar(ficheiro: File) {
    setErro(null);
    setProgresso(0);
    const form = new FormData();
    form.set('ficheiro', ficheiro);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/v1/conteudos/imagens');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgresso(e.loaded >= e.total ? 92 : Math.min(Math.round((e.loaded / e.total) * 90), 90)); };
    xhr.upload.onload = () => setProgresso(95);
    xhr.onload = () => {
      let resposta: { dados?: { url?: string }; message?: string; titulo?: string } = {};
      try { resposta = JSON.parse(xhr.responseText) as typeof resposta; } catch {}
      const novaUrl = resposta.dados?.url;
      if (xhr.status >= 200 && xhr.status < 300 && novaUrl) {
        setProgresso(100);
        aoAlterar(novaUrl);
        window.setTimeout(() => setProgresso(null), 250);
      } else {
        setErro(resposta.message ?? resposta.titulo ?? 'Não foi possível enviar a imagem.');
        setProgresso(null);
      }
    };
    xhr.onerror = () => { setErro('Falha de ligação ao enviar a imagem.'); setProgresso(null); };
    xhr.send(form);
  }

  function aoSelecionar(lista: FileList | null) {
    const f = lista?.[0];
    if (f) enviar(f);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="space-y-2">
      <div
        className={`group relative overflow-hidden rounded-sm border bg-stone-100 ${arrastar ? 'border-rose-400 ring-2 ring-rose-200' : 'border-black/10'}`}
        onDragOver={(e) => { e.preventDefault(); setArrastar(true); }}
        onDragLeave={(e) => { e.preventDefault(); setArrastar(false); }}
        onDrop={(e) => { e.preventDefault(); setArrastar(false); aoSelecionar(e.dataTransfer.files); }}
      >
        <button type="button" onClick={() => inputRef.current?.click()} className="relative block aspect-[16/9] w-full cursor-pointer" aria-label={src ? 'Substituir imagem' : 'Escolher imagem'}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${objectFit === 'contain' ? 'object-contain bg-white p-4' : 'object-cover'}`} />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-black/35">
              <ImagePlus className="h-10 w-10" />
              <span className="text-sm font-medium">Clique ou arraste uma imagem</span>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/25">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-black opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
              <UploadCloud className="h-4 w-4" /> {src ? 'Substituir imagem' : 'Enviar imagem'}
            </span>
          </div>
        </button>

        {src && (
          <button type="button" onClick={(e) => { e.stopPropagation(); aoRemover(); }} className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black" aria-label="Remover imagem" title="Remover imagem">
            <X className="h-4 w-4" />
          </button>
        )}

        {progresso !== null && (
          <div className="absolute inset-x-0 bottom-0 bg-black/45 px-3 py-2">
            <div className="flex items-center justify-between text-[11px] font-medium text-white/90">
              <span>{progresso >= 92 ? 'A processar no servidor...' : 'A enviar...'}</span><span>{progresso >= 92 ? '' : `${progresso}%`}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progresso}%` }} />
            </div>
          </div>
        )}

        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => aoSelecionar(e.target.files)} />
      </div>
      {erro && <p className="text-xs text-rose-700">{erro}</p>}
    </div>
  );
}

function GaleriaEditor({ urls, aoPedirRemocao, aoVer }: { urls: string[]; onChange: (v: string[]) => void; aoPedirRemocao: (idx: number) => void; aoVer?: (url: string) => void }) {
  const lista = urls.filter(Boolean);
  if (lista.length === 0) return null;
  return (
    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
      {lista.map((url, idx) => (
        <div key={`${url}-${idx}`} className="relative aspect-square overflow-hidden rounded-sm border border-black/10 bg-amber-50">
          <button type="button" onClick={() => aoVer?.(url)} className="absolute inset-0 cursor-pointer" aria-label={`Abrir imagem ${idx + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Imagem ${idx + 1}`} className="h-full w-full object-cover" />
          </button>
          <button type="button" onClick={() => aoPedirRemocao(idx)} className="absolute right-1.5 top-1.5 z-10 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black" aria-label={`Remover imagem ${idx + 1}`} title="Remover imagem">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function Campo({ label, obrigatorio, filhos, nome, erro }: { label: string; obrigatorio?: boolean; filhos: React.ReactNode; nome?: string; erro?: string | null }) {
  const invalido = !!erro && !!nome && erro === nome;
  return <label className="block" data-field={nome} data-invalid={invalido ? 'true' : undefined}>
    <span className="text-xs font-semibold text-black/55">{label}{obrigatorio ? ' *' : ''}</span>
    <div className={`mt-1 ${invalido ? 'campo-invalido rounded-sm ring-2 ring-rose-400' : ''}`}>{filhos}</div>
  </label>;
}

const inputCls = 'w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600';
const inputErroCls = 'w-full rounded-sm border border-rose-400 bg-rose-50/40 px-3 py-2.5 outline-none focus:border-rose-600';

export default function ConteudosPage() {
  const { fetchProtegido, papel } = usePainelAuth();
  const [tab, setTab] = useState<Tab>('artigos');
  const [artigos, setArtigos] = useState<Artigo[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [parceiros, setParceiros] = useState<Parceiro[]>([]);
  const textos: TextoPagina[] = [];
  const [pesquisaTexto, setPesquisaTexto] = useState('');
  const [paginaTexto, setPaginaTexto] = useState('');
  const [pesquisaConteudo, setPesquisaConteudo] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [mostrarTabs, setMostrarTabs] = useState(true);

  useEffect(() => {
    let ultimoY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - ultimoY;
      if (Math.abs(delta) < 8) return;
      setMostrarTabs(delta < 0 || y < 60);
      ultimoY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [loading, setLoading] = useState(true);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const [proximoCursor, setProximoCursor] = useState<string | null>(null);
  const [cursores, setCursores] = useState<Record<Tab, string | null>>({ artigos: null, projetos: null, servicos: null, parceiros: null });
  const [carregado, setCarregado] = useState<Record<Tab, boolean>>({ artigos: false, projetos: false, servicos: false, parceiros: false });
  const [totais, setTotais] = useState<Record<Tab, { total: number; publicados: number }>>({
    artigos: { total: 0, publicados: 0 },
    projetos: { total: 0, publicados: 0 },
    servicos: { total: 0, publicados: 0 },
    parceiros: { total: 0, publicados: 0 },
  });
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [toast, setToast] = useState<{ variante: 'sucesso' | 'erro' | 'aviso' | 'info'; titulo: string; mensagem: string } | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);
  const [campoInvalido, setCampoInvalido] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<Confirmar | null>(null);
  const [aApagar, setAApagar] = useState(false);
  const [confirmarImagem, setConfirmarImagem] = useState<{ tipo: 'principal' | 'galeria'; tab: Tab | 'textos'; indice?: number } | null>(null);
  const [editarArtigo, setEditarArtigo] = useState<Artigo | null>(null);
  const [editarProjeto, setEditarProjeto] = useState<Projeto | null>(null);
  const [editarServico, setEditarServico] = useState<Servico | null>(null);
  const [editarParceiro, setEditarParceiro] = useState<Parceiro | null>(null);
  const [editarTexto, setEditarTexto] = useState<TextoPagina | null>(null);
  const [snapshotEdicao, setSnapshotEdicao] = useState<string>('');
  const [confirmarSemTraducao, setConfirmarSemTraducao] = useState<{ tipo: Tab; campos: { campo: string; label: string }[] } | null>(null);
  const [imagemModal, setImagemModal] = useState<string | null>(null);
  const [modalLimpar, setModalLimpar] = useState(false);
  const [senhaLimpar, setSenhaLimpar] = useState('');
  const [aLimpar, setALimpar] = useState(false);

  const listaConteudoActual = (({ artigos, projetos, servicos, parceiros } as Record<string, unknown[]>)[tab] ?? []).filter((item) => {
        const q = pesquisaConteudo.trim().toLowerCase();
        const i = item as Record<string, unknown>;
        const campos = [i.titulo, i.tituloEn, i.nome, i.categoria, i.categoriaEn, i.cliente, i.resumo, i.resumoEn, i.descricao, i.descricaoEn, i.slug].filter(Boolean).map(String);
        const okQ = !q || campos.some((v) => v.toLowerCase().includes(q));
        const cat = String(i.categoria ?? '');
        const okCat = !categoriaFiltro || cat === categoriaFiltro;
        return okQ && okCat;
      });
  const listaPaginada = listaConteudoActual;
  const temMais = !!proximoCursor;

  async function carregar(tabAlvo: Tab = tab, cursor?: string, acrescentar = false, forcar = false) {
    if (!acrescentar && !forcar && carregado[tabAlvo]) { setProximoCursor(cursores[tabAlvo] ?? null); setLoading(false); return; }
    if (acrescentar) setACarregarMais(true); else { setLoading(true); setErro(null); setProximoCursor(null); setCursores((prev) => ({ ...prev, [tabAlvo]: null })); }
    try {
      const qs = new URLSearchParams({ limite: '6' });
      if (cursor) qs.set('cursor', cursor);
      const res = await fetchProtegido(`/api/v1/conteudos/${tabAlvo}?${qs.toString()}`);
      if (!res || !res.ok) throw new Error('erro');
      const data = await lerResposta<{ dados: any[]; meta?: { proximoCursor?: string | null; total?: number; publicados?: number; totais?: Record<Tab, { total: number; publicados: number }> } }>(res);
      const items = data.dados ?? [];
      const next = data.meta?.proximoCursor ?? null;
      if (tabAlvo === 'artigos') setArtigos((prev) => acrescentar ? [...prev, ...items] : items);
      if (tabAlvo === 'projetos') setProjetos((prev) => acrescentar ? [...prev, ...items] : items);
      if (tabAlvo === 'servicos') setServicos((prev) => acrescentar ? [...prev, ...items] : items);
      if (tabAlvo === 'parceiros') setParceiros((prev) => acrescentar ? [...prev, ...items] : items);
      if (data.meta?.totais) {
        setTotais(data.meta.totais);
      } else if (typeof data.meta?.total === 'number') {
        setTotais((prev) => ({ ...prev, [tabAlvo]: { total: data.meta?.total ?? 0, publicados: data.meta?.publicados ?? 0 } }));
      }
      setProximoCursor(next);
      setCursores((prev) => ({ ...prev, [tabAlvo]: next }));
      setCarregado((prev) => ({ ...prev, [tabAlvo]: true }));
    } catch { if (!acrescentar) setErro('Não foi possível carregar os conteúdos.'); }
    finally { setLoading(false); setACarregarMais(false); }
  }
  useEffect(() => { void carregar(tab); }, [tab]);

  useEffect(() => {
    if (!proximoCursor || aCarregarMais || loading) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void carregar(tab, proximoCursor, true);
    }, { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [proximoCursor, aCarregarMais, loading, tab]);

  function abrirArtigo(a: Artigo | null) {
    setErroFormulario(null);
    const inicial = a ? { ...a, corpo: Array.isArray(a.corpo) ? a.corpo : [], corpoEn: Array.isArray(a.corpoEn) ? a.corpoEn : [], galeria: Array.isArray(a.galeria) ? a.galeria : [] } : artigoVazio();
    setEditarArtigo(inicial);
    setSnapshotEdicao(JSON.stringify(inicial));
  }
  function abrirProjeto(p: Projeto | null) {
    setErroFormulario(null);
    const inicial = p ? { ...p, solucao: Array.isArray(p.solucao) ? p.solucao : [], solucaoEn: Array.isArray(p.solucaoEn) ? p.solucaoEn : [], galeria: Array.isArray(p.galeria) ? p.galeria : [] } : projetoVazio();
    setEditarProjeto(inicial);
    setSnapshotEdicao(JSON.stringify(inicial));
  }
  function abrirServico(s: Servico | null) {
    setErroFormulario(null);
    const numero = String(servicos.length + 1).padStart(2, '0');
    const inicial = s ? { ...s, itens: Array.isArray(s.itens) ? s.itens : [], itensEn: Array.isArray(s.itensEn) ? s.itensEn : [] } : servicoVazio(numero);
    setEditarServico(inicial);
    setSnapshotEdicao(JSON.stringify(inicial));
  }
  function abrirParceiro(p: Parceiro | null) {
    setErroFormulario(null);
    const inicial = p ? { ...p } : parceiroVazio();
    setEditarParceiro(inicial);
    setSnapshotEdicao(JSON.stringify(inicial));
  }
  function abrirTexto(t: TextoPagina | null) {
    setErroFormulario(null);
    const inicial = t ? { ...t, texto: t.texto ?? '', textoEn: t.textoEn ?? '', imagem: t.imagem ?? '' } : textoVazio();
    setEditarTexto(inicial);
    setSnapshotEdicao(JSON.stringify(inicial));
  }

  function camposSemTraducao(tipo: Tab, valor: any): { campo: string; label: string }[] {
    const faltas: { campo: string; label: string }[] = [];
    const add = (cond: boolean, campo: string, label: string) => { if (cond) faltas.push({ campo, label }); };
    if (tipo === 'artigos') {
      add(!!valor.titulo?.trim() && !valor.tituloEn?.trim(), 'tituloEn', 'Título (EN)');
      add(!!valor.resumo?.trim() && !valor.resumoEn?.trim(), 'resumoEn', 'Resumo (EN)');
      add(!!valor.categoria?.trim() && !valor.categoriaEn?.trim(), 'categoriaEn', 'Categoria (EN)');
      add(Array.isArray(valor.corpo) && valor.corpo.filter(Boolean).length > 0 && (!Array.isArray(valor.corpoEn) || valor.corpoEn.filter(Boolean).length === 0), 'corpoEn', 'Corpo (EN)');
    } else if (tipo === 'projetos') {
      add(!!valor.titulo?.trim() && !valor.tituloEn?.trim(), 'tituloEn', 'Título (EN)');
      add(!!valor.categoria?.trim() && !valor.categoriaEn?.trim(), 'categoriaEn', 'Categoria (EN)');
      add(!!valor.objectivo?.trim() && !valor.objectivoEn?.trim(), 'objectivoEn', 'Objectivo (EN)');
      add(Array.isArray(valor.solucao) && valor.solucao.filter(Boolean).length > 0 && (!Array.isArray(valor.solucaoEn) || valor.solucaoEn.filter(Boolean).length === 0), 'solucaoEn', 'Solução (EN)');
    } else if (tipo === 'servicos') {
      add(!!valor.titulo?.trim() && !valor.tituloEn?.trim(), 'tituloEn', 'Título (EN)');
      add(!!valor.categoria?.trim() && !valor.categoriaEn?.trim(), 'categoriaEn', 'Categoria (EN)');
      add(!!valor.descricao?.trim() && !valor.descricaoEn?.trim(), 'descricaoEn', 'Descrição (EN)');
      add(!!valor.needTitle?.trim() && !valor.needTitleEn?.trim(), 'needTitleEn', 'Título necessidade (EN)');
      add(!!valor.needCategory?.trim() && !valor.needCategoryEn?.trim(), 'needCategoryEn', 'Categoria necessidade (EN)');
      add(!!valor.serviceTitle?.trim() && !valor.serviceTitleEn?.trim(), 'serviceTitleEn', 'Título do serviço (EN)');
      add(Array.isArray(valor.itens) && valor.itens.filter(Boolean).length > 0 && (!Array.isArray(valor.itensEn) || valor.itensEn.filter(Boolean).length === 0), 'itensEn', 'Itens (EN)');
    } else if (tipo === 'parceiros') {
      add(!!valor.categoria?.trim() && !valor.categoriaEn?.trim(), 'categoriaEn', 'Categoria (EN)');
      add(!!valor.descricao?.trim() && !valor.descricaoEn?.trim(), 'descricaoEn', 'Descrição (EN)');
    } else if ((tipo as string) === 'textos') {
      add(!!valor.texto?.trim() && !valor.textoEn?.trim(), 'textoEn', 'Texto (EN)');
    }
    return faltas;
  }

  async function limparTodoConteudo() {
    if (!senhaLimpar.trim()) {
      setToast({ variante: 'erro', titulo: 'Palavra-passe obrigatória', mensagem: 'Introduza a sua palavra-passe para confirmar.' });
      return;
    }
    setALimpar(true);
    try {
      const res = await fetchProtegido('/api/v1/conteudos/limpar-todo-conteudo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ palavraPasse: senhaLimpar }),
      });
      await lerResposta(res);
      setModalLimpar(false);
      setSenhaLimpar('');
      setArtigos([]); setProjetos([]); setServicos([]); setParceiros([]);
      setCursores({ artigos: null, projetos: null, servicos: null, parceiros: null });
      setProximoCursor(null);
      setToast({ variante: 'sucesso', titulo: 'Conteúdo limpo', mensagem: 'Todo o conteúdo foi limpo.' });
      void carregar(tab, undefined, false, true);
    } catch (err) {
      setToast({ variante: 'erro', titulo: 'Não foi possível limpar', mensagem: err instanceof Error ? err.message : 'Ocorreu um erro.' });
    } finally {
      setALimpar(false);
    }
  }

  async function guardar(tipo: Tab | 'textos', forcarSemTraducao = false) {
    const mapa = {
      artigos: { estado: editarArtigo, validar: validarArtigo, titulo: 'Artigo' },
      projetos: { estado: editarProjeto, validar: validarProjeto, titulo: 'Projecto' },
      servicos: { estado: editarServico, validar: validarServico, titulo: 'Serviço' },
      parceiros: { estado: editarParceiro, validar: validarParceiro, titulo: 'Parceiro' },
      textos: { estado: editarTexto, validar: validarTexto, titulo: 'Texto' },
    } as const;
    const actual = mapa[tipo];
    const valor = actual.estado as { id: string } | null;
    if (!valor) return;
    const invalido = (actual.validar as (v: unknown) => ErroCampo | null)(valor);
    if (invalido) {
      setErroFormulario(invalido.mensagem);
      setCampoInvalido(invalido.campo);
      setToast({ variante: 'erro', titulo: 'Verifique os dados', mensagem: invalido.mensagem });
      window.setTimeout(() => {
        const el = document.querySelector(`[data-field="${invalido.campo}"]`) as HTMLElement | null;
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const input = el.querySelector('input, textarea, select') as HTMLElement | null;
          input?.focus?.();
          el.classList.remove('animate-[shake_.28s_ease-in-out_0s_2]');
          void el.offsetWidth;
          el.classList.add('animate-[shake_.28s_ease-in-out_0s_2]');
        }
      }, 50);
      return;
    }
    if (!forcarSemTraducao) {
      const faltas = camposSemTraducao(tipo as Tab, valor);
      if (faltas.length > 0) {
        setConfirmarSemTraducao({ tipo: tipo as Tab, campos: faltas });
        return;
      }
    }
    setErroFormulario(null);
    setCampoInvalido(null);
    setAGuardar(true);
    try {
      const novo = !valor.id;
      const url = novo ? `/api/v1/conteudos/${tipo}` : `/api/v1/conteudos/${tipo}/${valor.id}`;
      const corpo = limparCampos(tipo as Tab, valor);
      await lerResposta(await fetchProtegido(url, { method: novo ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }));
      setEditarArtigo(null); setEditarProjeto(null); setEditarServico(null); setEditarParceiro(null); setEditarTexto(null);
      await carregar(tab, undefined, false, true);
      setToast({ variante: 'sucesso', titulo: novo ? `${actual.titulo} criado` : `${actual.titulo} actualizado`, mensagem: novo ? `${actual.titulo} criado com sucesso.` : `${actual.titulo} actualizado com sucesso.` });
    } catch (e) {
      const msg = e instanceof Error ? e.message : `Não foi possível guardar o ${actual.titulo.toLowerCase()}.`;
      setErroFormulario(msg);
      setToast({ variante: 'erro', titulo: 'Não foi possível guardar', mensagem: msg });
    }
    finally { setAGuardar(false); }
  }

  function limparCampos(tipo: Tab, valor: Record<string, unknown>) {
    const copia = { ...valor };
    delete copia.id;
    delete copia.criadoEm;
    delete copia.actualizadoEm;
    delete copia.createdAt;
    delete copia.updatedAt;
    for (const chave of Object.keys(copia)) {
      if (copia[chave] === '' || copia[chave] === undefined) delete copia[chave];
    }
    if (tipo === 'artigos') {
      copia.corpoEn = (copia.corpoEn as string[])?.length ? copia.corpoEn : undefined;
      if (!copia.corpoEn) delete copia.corpoEn;
    }
    if (tipo === 'projetos') {
      copia.solucaoEn = (copia.solucaoEn as string[])?.length ? copia.solucaoEn : undefined;
      if (!copia.solucaoEn) delete copia.solucaoEn;
      if (!copia.servicoId) delete copia.servicoId;
    }
    if (tipo === 'servicos') {
      copia.itensEn = (copia.itensEn as string[])?.length ? copia.itensEn : undefined;
      if (!copia.itensEn) delete copia.itensEn;
      if (!copia.href) copia.href = `/servicos/${String(copia.slug)}`;
    }
    if ((tipo as string) === 'textos') {
      if (!copia.imagem) delete copia.imagem;
    }
    return copia;
  }

  async function apagar() {
    if (!confirmar) return;
    setAApagar(true);
    try {
      await lerResposta(await fetchProtegido(`/api/v1/conteudos/${confirmar.tipo}/${confirmar.id}`, { method: 'DELETE' }));
      setConfirmar(null);
      await carregar(tab, undefined, false, true);
      const nomes = { artigos: 'Artigo', projetos: 'Projecto', servicos: 'Serviço', parceiros: 'Parceiro', textos: 'Texto' };
      setFeedback({ ok: true, msg: `${nomes[confirmar.tipo]} apagado.` });
    } catch (e) {
      setConfirmar(null);
      setFeedback({ ok: false, msg: e instanceof Error ? e.message : 'Não foi possível apagar.' });
    } finally { setAApagar(false); }
  }

  const tabs: { id: Tab; label: string; icone: React.ReactNode }[] = [
    { id: 'artigos', label: 'Artigos', icone: <FileText className="h-4 w-4" aria-hidden="true" /> },
    { id: 'projetos', label: 'Projectos', icone: <FolderKanban className="h-4 w-4" aria-hidden="true" /> },
    { id: 'servicos', label: 'Serviços', icone: <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" /> },
    { id: 'parceiros', label: 'Parceiros', icone: <Handshake className="h-4 w-4" aria-hidden="true" /> },
  ];
  const nomeNovo: Record<Tab, string> = { artigos: 'Novo artigo', projetos: 'Novo projecto', servicos: 'Novo serviço', parceiros: 'Novo parceiro' };
  const vazio = {
    artigos: { titulo: 'Sem artigos', mensagem: 'Crie o primeiro artigo do blog.' },
    projetos: { titulo: 'Sem projectos', mensagem: 'Crie o primeiro projecto do portfólio.' },
    servicos: { titulo: 'Sem serviços', mensagem: 'Crie o primeiro serviço do site.' },
    parceiros: { titulo: 'Sem parceiros', mensagem: 'Crie o primeiro parceiro do site.' },
  } as Record<Tab, { titulo: string; mensagem: string }>;
  const stats = [
    { label: 'Artigos', ...totais.artigos },
    { label: 'Projectos', ...totais.projetos },
    { label: 'Serviços', ...totais.servicos },
    { label: 'Parceiros', ...totais.parceiros },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-black/40">[conteúdos]</p>
          <h1 className="mt-2 text-2xl font-extrabold text-black sm:text-3xl">Conteúdos do site</h1>
          <p className="mt-2 text-sm text-black/60">Gerir artigos, projectos, serviços e parceiros.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {papel === 'ADMIN' && (
            <button type="button" onClick={() => { setSenhaLimpar(''); setModalLimpar(true); }} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50">
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Limpar todo o conteúdo
            </button>
          )}
          <button type="button" onClick={() => ({ artigos: abrirArtigo, projetos: abrirProjeto, servicos: abrirServico, parceiros: abrirParceiro, textos: abrirTexto })[tab](null)} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
            <Plus className="h-4 w-4" aria-hidden="true" /> {nomeNovo[tab]}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-sm border border-black/10 bg-white p-4">
            <p className="text-xs font-semibold tracking-widest text-black/40">{s.label.toUpperCase()}</p>
            <p className="mt-2 text-2xl font-extrabold text-black">{s.total}</p>
            <p className="mt-1 text-xs text-black/55">{s.publicados} publicado{s.publicados === 1 ? '' : 's'} · {s.total - s.publicados} rascunho{s.total - s.publicados === 1 ? '' : 's'}</p>
          </div>
        ))}
      </div>

      <div className={`sticky top-16 z-20 -mx-1 mt-6 flex flex-nowrap gap-2 overflow-x-auto bg-amber-50/95 px-1 py-2 backdrop-blur transition-transform duration-200 lg:top-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${mostrarTabs ? 'translate-y-0' : '-translate-y-[140%] pointer-events-none'}`}>
        {tabs.map((item) => (
          <button key={item.id} type="button" onClick={() => { setTab(item.id); setCategoriaFiltro(''); setPesquisaConteudo(''); setMostrarTabs(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === item.id ? 'bg-rose-600 text-white' : 'border border-black/15 bg-amber-50 text-black/70 hover:bg-black/5'}`}>{item.icone} {item.label}</button>
        ))}
      </div>

      {(tab as string) !== 'textos' && !loading && !erro && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Pesquisar</span>
            <input value={pesquisaConteudo} onChange={(e) => setPesquisaConteudo(e.target.value)} placeholder="Nome, título, categoria..." className={`${inputCls} mt-1`} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Filtrar por categoria</span>
            <select value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)} className={`${inputCls} mt-1`}>
              <option value="">Todas as categorias</option>
              {[...new Set((({ artigos, projetos, servicos, parceiros } as Record<string, any[]>)[tab] ?? []).map((i: any) => String(i.categoria ?? '')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt')).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
      )}

      {(tab as string) === 'textos' && !loading && !erro && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Pesquisar texto</span>
            <input value={pesquisaTexto} onChange={(e) => setPesquisaTexto(e.target.value)} placeholder="Chave, página ou conteúdo" className={`${inputCls} mt-1`} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-black/55">Filtrar por página</span>
            <select value={paginaTexto} onChange={(e) => setPaginaTexto(e.target.value)} className={`${inputCls} mt-1`}>
              <option value="">Todas as páginas</option>
              {[...new Set(textos.map((t) => t.pagina))].sort().map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        </div>
      )}

      {feedback && (
        <ModalAcao titulo={feedback.ok ? 'Acção concluída' : 'Não foi possível concluir'} descricao={feedback.ok ? 'A alteração foi guardada.' : 'Verifique a mensagem abaixo.'} icone={feedback.ok ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <AlertCircle className="h-5 w-5" aria-hidden="true" />} onFechar={() => setFeedback(null)}>
          <EstadoMensagem variante={feedback.ok ? 'sucesso' : 'erro'} titulo={feedback.ok ? 'Tudo certo' : 'Ocorreu um problema'} mensagem={feedback.msg} />
          <div className="mt-6 flex justify-end"><button type="button" onClick={() => setFeedback(null)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Fechar</button></div>
        </ModalAcao>
      )}
      {toast && <ToastPainel variante={toast.variante} titulo={toast.titulo} mensagem={toast.mensagem} onFechar={() => setToast(null)} />}

      {confirmar && (
        <ModalAcao titulo={`Apagar ${{ artigos: 'artigo', projetos: 'projecto', servicos: 'serviço', parceiros: 'parceiro', textos: 'texto' }[confirmar.tipo]}`} descricao="Esta acção não pode ser anulada." icone={<Trash2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setConfirmar(null)}>
          <p className="text-sm text-black/70">Confirmas a remoção de <span className="font-semibold text-black">{confirmar.titulo}</span>?</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setConfirmar(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
            <button type="button" onClick={() => void apagar()} disabled={aApagar} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aApagar && <Loader2 className="h-4 w-4 animate-spin" />} {aApagar ? 'A apagar...' : 'Apagar'}</button>
          </div>
        </ModalAcao>
      )}

      {confirmarImagem && (
        <ModalAcao titulo="Remover imagem" descricao="Confirme antes de remover." icone={<Trash2 className="h-5 w-5" aria-hidden="true" />} onFechar={() => setConfirmarImagem(null)}>
          <p className="text-sm text-black/70">{confirmarImagem.tipo === 'principal' ? 'Deseja remover a imagem principal? Poderá escolher outra depois.' : 'Deseja remover esta imagem da galeria?'}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setConfirmarImagem(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
            <button type="button" onClick={() => {
              const c = confirmarImagem;
              if (!c) return;
              if (c.tipo === 'principal') {
                if (c.tab === 'artigos') setEditarArtigo((v) => v ? { ...v, imagem: '' } : v);
                if (c.tab === 'projetos') setEditarProjeto((v) => v ? { ...v, imagem: '' } : v);
                if (c.tab === 'servicos') setEditarServico((v) => v ? { ...v, imagem: '' } : v);
                if (c.tab === 'textos') setEditarTexto((v) => v ? { ...v, imagem: '' } : v);
              } else {
                if (c.tab === 'artigos') setEditarArtigo((v) => v ? { ...v, galeria: v.galeria.filter((_, i) => i !== c.indice) } : v);
                if (c.tab === 'projetos') setEditarProjeto((v) => v ? { ...v, galeria: v.galeria.filter((_, i) => i !== c.indice) } : v);
              }
              setConfirmarImagem(null);
            }} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Remover</button>
          </div>
        </ModalAcao>
      )}

      {confirmarSemTraducao && (
        <ModalAcao titulo="Falta tradução em inglês" descricao="Parte deste conteúdo não tem tradução." icone={<AlertCircle className="h-5 w-5" aria-hidden="true" />} onFechar={() => setConfirmarSemTraducao(null)}>
          <p className="text-sm text-black/70">Os seguintes campos em inglês estão vazios:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-black/70">
            {confirmarSemTraducao.campos.map((c) => <li key={c.campo}>{c.label}</li>)}
          </ul>
          <p className="mt-3 text-sm text-black/60">Pode guardar assim mesmo, mas essa parte não terá tradução no site.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setConfirmarSemTraducao(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
            <button type="button" onClick={() => {
              const alvo = confirmarSemTraducao.campos[0]?.campo;
              setConfirmarSemTraducao(null);
              window.setTimeout(() => {
                if (!alvo) return;
                const el = document.querySelector(`[data-field="${alvo}"]`) as HTMLElement | null;
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  const input = el.querySelector('input, textarea, select') as HTMLElement | null;
                  input?.focus?.();
                }
              }, 80);
            }} className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100">Traduzir</button>
            <button type="button" onClick={() => { const tipo = confirmarSemTraducao.tipo; setConfirmarSemTraducao(null); void guardar(tipo, true); }} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Ok, guardar assim</button>
          </div>
        </ModalAcao>
      )}

      <div className="mt-6">
        <RevelacaoPainel pronto={!loading} variante="tabela">
          {erro ? (
            <EstadoMensagem variante="erro" titulo="Erro ao carregar" mensagem={erro} layout="centro" acao={{ label: 'Tentar novamente', onClick: () => void carregar(tab, undefined, false, true) }} />
          ) : (() => {
            if ((tab as string) === 'textos') {
              const lista = listaPaginada as TextoPagina[];
              if (listaConteudoActual.length === 0) {
                return <EstadoMensagem variante="info" titulo={textos.length === 0 ? 'Sem textos' : 'Nenhum texto encontrado'} mensagem={textos.length === 0 ? 'Os textos institucionais do site aparecem aqui quando estiverem publicados na base de dados.' : 'Ajuste a pesquisa ou o filtro para encontrar o texto pretendido.'} layout="centro" />;
              }
              return (
                <div>
                  <div className="max-w-full overflow-x-auto rounded-sm border border-black/10 bg-white">
                    <table className="min-w-full text-left text-sm">
                      <thead className="border-b border-black/10 bg-amber-50/60 text-black/60"><tr><th className="whitespace-nowrap px-4 py-3 font-semibold">Página</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Chave</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Texto (PT)</th><th className="whitespace-nowrap px-4 py-3 font-semibold">Estado</th><th className="px-4 py-3"></th></tr></thead>
                      <tbody>
                        {lista.map((t) => (
                        <tr key={t.id} className="cursor-pointer border-b border-black/5 last:border-0 hover:bg-black/[0.02]" onClick={() => abrirTexto(t)}>
                          <td className="whitespace-nowrap px-4 py-3 text-black/70">{t.pagina}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-black">{t.chave}</td>
                          <td className="max-w-md px-4 py-3 text-black/70"><span className="line-clamp-2">{t.texto || <span className="text-black/35">(sem texto em português)</span>}</span></td>
                          <td className="whitespace-nowrap px-4 py-3"><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${t.publicado ? 'bg-emerald-50 text-emerald-700' : 'bg-black/5 text-black/55'}`}>{t.publicado ? 'Publicado' : 'Rascunho'}</span></td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex justify-end gap-2">
                              <button type="button" onClick={(e) => { e.stopPropagation(); abrirTexto(t); }} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-medium text-black/70 hover:bg-black/5"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                              <button type="button" onClick={(e) => { e.stopPropagation(); setConfirmar({ tipo: 'textos', id: t.id, titulo: t.chave }); }} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Apagar</button>
                            </div>
                          </td>
                        </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {temMais && (
                    <div ref={sentinelRef} className="mt-6">
                      {aCarregarMais && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="overflow-hidden rounded-sm border border-black/10 bg-white">
                              <div className="aspect-[4/3] w-full animate-pulse bg-black/[0.06]" />
                              <div className="space-y-2 p-4">
                                <div className="h-2.5 w-16 animate-pulse rounded-sm bg-black/10" />
                                <div className="h-4 w-3/4 animate-pulse rounded-sm bg-black/10" />
                                <div className="h-3 w-1/2 animate-pulse rounded-sm bg-black/10" />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            }
            const tabConteudo = tab as Tab;
            const lista = listaPaginada as unknown[];
            if (listaConteudoActual.length === 0) {
              const haFiltro = pesquisaConteudo.trim() || categoriaFiltro;
              return <EstadoMensagem variante="info" titulo={haFiltro ? 'Sem resultados' : vazio[tab].titulo} mensagem={haFiltro ? 'Tente outra pesquisa ou categoria.' : vazio[tab].mensagem} layout="centro" />;
            }

            const cardInfo = (item: any) => {
              if (tabConteudo === 'artigos') return { imagem: item.imagem, titulo: item.titulo, subtitulo: item.data || item.slug, categoria: item.categoria, publicado: item.publicado, abrir: () => abrirArtigo(item as Artigo), confirma: item.titulo, objectPosition: 'object-center' };
              if (tabConteudo === 'projetos') return { imagem: item.imagem, titulo: item.titulo, subtitulo: item.cliente, categoria: item.categoria, publicado: item.publicado, abrir: () => abrirProjeto(item as Projeto), confirma: `${item.cliente}: ${item.titulo}`, objectPosition: 'object-center' };
              if (tabConteudo === 'servicos') return { imagem: item.imagem, titulo: item.titulo, subtitulo: item.numero ? `Nº ${item.numero}` : item.slug, categoria: item.categoria, publicado: item.publicado, abrir: () => abrirServico(item as Servico), confirma: item.titulo, objectPosition: 'object-center' };
              return { imagem: item.logo, titulo: item.nome, subtitulo: item.url || item.slug, categoria: item.categoria, publicado: item.publicado, abrir: () => abrirParceiro(item as Parceiro), confirma: item.nome, objectPosition: 'object-contain p-4 bg-white' };
            };

            return (
            <div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {lista.map((item) => {
                  const info = cardInfo(item as any);
                  const id = (item as { id: string }).id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={info.abrir}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-sm border border-black/10 bg-white text-left transition-shadow hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        {info.imagem ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={info.imagem} alt={info.titulo} className={`absolute inset-0 h-full w-full ${tabConteudo === 'parceiros' ? 'object-contain p-6' : 'object-cover'} transition-transform duration-300 group-hover:scale-[1.02]`} loading="lazy" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-black/25"><ImagePlus className="h-10 w-10" /></div>
                        )}
                        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                          <span className={`rounded-sm px-2 py-1 text-[11px] font-semibold ${info.publicado ? 'bg-emerald-50/95 text-emerald-700' : 'bg-white/95 text-black/60'}`}>{info.publicado ? 'Publicado' : 'Rascunho'}</span>
                        </div>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col p-4">
                        {info.categoria && <p className="text-[11px] font-semibold tracking-widest text-black/40 uppercase">{info.categoria}</p>}
                        <h3 className="mt-1 line-clamp-2 text-base font-extrabold text-black">{info.titulo}</h3>
                        {info.subtitulo && <p className="mt-1 line-clamp-1 text-sm text-black/55">{info.subtitulo}</p>}
                        <div className="mt-4 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 group-hover:text-rose-800"><Pencil className="h-3.5 w-3.5" /> Editar detalhes</span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => { e.stopPropagation(); setConfirmar({ tipo: tabConteudo, id, titulo: info.confirma }); }}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setConfirmar({ tipo: tabConteudo, id, titulo: info.confirma }); } }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Apagar
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {temMais && (
                <div ref={sentinelRef} className="mt-6">
                  {aCarregarMais && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="overflow-hidden rounded-sm border border-black/10 bg-white">
                          <div className="aspect-[4/3] w-full animate-pulse bg-black/[0.06]" />
                          <div className="space-y-2 p-4">
                            <div className="h-2.5 w-16 animate-pulse rounded-sm bg-black/10" />
                            <div className="h-4 w-3/4 animate-pulse rounded-sm bg-black/10" />
                            <div className="h-3 w-1/2 animate-pulse rounded-sm bg-black/10" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            );
          })()}
        </RevelacaoPainel>
      </div>

      {editarArtigo && (
        <ModalAcao titulo={editarArtigo.id ? 'Editar artigo' : 'Novo artigo'} descricao="Preencha os campos do artigo." icone={<FileText className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarArtigo(null)} largo>
          <div className="grid gap-4 text-sm">
            <div>
              <span className="text-xs font-semibold text-black/55">Imagem principal *</span>
              <div className="mt-1">
                <ImagemPrincipalEditor url={editarArtigo.imagem} alt="Imagem do artigo" aoAlterar={(url) => setEditarArtigo((a) => a ? { ...a, imagem: url } : a)} aoRemover={() => setConfirmarImagem({ tipo: 'principal', tab: 'artigos' })} />
              </div>
            </div>
            <Campo erro={campoInvalido} nome="titulo" label="Título" obrigatorio filhos={<input value={editarArtigo.titulo} onChange={(e) => setEditarArtigo({ ...editarArtigo, titulo: e.target.value, slug: editarArtigo.id ? editarArtigo.slug : slugificar(e.target.value) })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="slug" label="Slug (gerado automaticamente)" obrigatorio filhos={<div className="flex gap-2"><input value={editarArtigo.slug} readOnly placeholder="titulo-do-artigo" className={`${inputCls} bg-black/[0.03] text-black/55`} />{editarArtigo.id && <button type="button" onClick={() => setEditarArtigo({ ...editarArtigo, slug: slugificar(editarArtigo.titulo) })} className="shrink-0 cursor-pointer rounded-sm border border-black/15 px-3 text-xs font-medium text-black/70 hover:bg-black/5">Regenerar</button>}</div>} />
              <Campo erro={campoInvalido} nome="data" label="Data" obrigatorio filhos={<input type="date" value={dataParaCalendario(editarArtigo.data)} onChange={(e) => { if (!e.target.value) return; setEditarArtigo({ ...editarArtigo, data: e.target.value, dataEn: dataCurta(e.target.value, 'en') }); }} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="tituloEn" label="Título (EN)" filhos={<input value={editarArtigo.tituloEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, tituloEn: e.target.value })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="resumo" label="Resumo" obrigatorio filhos={<textarea value={editarArtigo.resumo} onChange={(e) => setEditarArtigo({ ...editarArtigo, resumo: e.target.value })} rows={2} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="resumoEn" label="Resumo (EN)" filhos={<textarea value={editarArtigo.resumoEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, resumoEn: e.target.value })} rows={2} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="categoria" label="Categoria" obrigatorio filhos={<input value={editarArtigo.categoria} onChange={(e) => setEditarArtigo({ ...editarArtigo, categoria: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="categoriaEn" label="Categoria (EN)" filhos={<input value={editarArtigo.categoriaEn ?? ''} onChange={(e) => setEditarArtigo({ ...editarArtigo, categoriaEn: e.target.value })} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="imagem" label="URL da imagem (opcional)" filhos={<input value={editarArtigo.imagem} onChange={(e) => setEditarArtigo({ ...editarArtigo, imagem: e.target.value })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="corpo" label="Corpo (um parágrafo por linha)" obrigatorio filhos={<textarea value={texto(editarArtigo.corpo)} onChange={(e) => setEditarArtigo({ ...editarArtigo, corpo: linhas(e.target.value) })} rows={5} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="corpoEn" label="Corpo (EN, um parágrafo por linha)" filhos={<textarea value={texto(editarArtigo.corpoEn)} onChange={(e) => setEditarArtigo({ ...editarArtigo, corpoEn: linhas(e.target.value) })} rows={4} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="galeria" label="Galeria (um URL por linha)" filhos={<textarea value={texto(editarArtigo.galeria)} onChange={(e) => setEditarArtigo({ ...editarArtigo, galeria: linhas(e.target.value) })} rows={3} className={inputCls} />} />
            <UploadImagens rotulo="Adicionar imagens à galeria" aoConcluir={(urls) => setEditarArtigo((a) => a ? { ...a, galeria: [...a.galeria.filter(Boolean), ...urls] } : a)} />
            <GaleriaEditor urls={editarArtigo.galeria} onChange={(v) => setEditarArtigo({ ...editarArtigo, galeria: v })} aoPedirRemocao={(indice) => setConfirmarImagem({ tipo: 'galeria', tab: 'artigos', indice })} aoVer={setImagemModal} />
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarArtigo.publicado} onChange={(e) => setEditarArtigo({ ...editarArtigo, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarArtigo(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardar('artigos')} disabled={aGuardar || JSON.stringify(editarArtigo) === snapshotEdicao} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {editarProjeto && (
        <ModalAcao titulo={editarProjeto.id ? 'Editar projecto' : 'Novo projecto'} descricao="Preencha os campos do projecto." icone={<FolderKanban className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarProjeto(null)} largo>
          <div className="grid gap-4 text-sm">
            <div>
              <span className="text-xs font-semibold text-black/55">Imagem principal *</span>
              <div className="mt-1">
                <ImagemPrincipalEditor url={editarProjeto.imagem} alt="Imagem do projecto" aoAlterar={(url) => setEditarProjeto((p) => p ? { ...p, imagem: url } : p)} aoRemover={() => setConfirmarImagem({ tipo: 'principal', tab: 'projetos' })} />
              </div>
            </div>
            <Campo erro={campoInvalido} nome="cliente" label="Cliente" obrigatorio filhos={<input value={editarProjeto.cliente} onChange={(e) => setEditarProjeto({ ...editarProjeto, cliente: e.target.value })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="titulo" label="Título" obrigatorio filhos={<input value={editarProjeto.titulo} onChange={(e) => setEditarProjeto({ ...editarProjeto, titulo: e.target.value, slug: editarProjeto.id || editarProjeto.slug ? editarProjeto.slug : slugificar(e.target.value) })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="slug" label="Slug (gerado automaticamente)" obrigatorio filhos={<div className="flex gap-2"><input value={editarProjeto.slug} readOnly placeholder="titulo-do-projecto" className={`${inputCls} bg-black/[0.03] text-black/55`} />{editarProjeto.id && <button type="button" onClick={() => setEditarProjeto({ ...editarProjeto, slug: slugificar(editarProjeto.titulo) })} className="shrink-0 cursor-pointer rounded-sm border border-black/15 px-3 text-xs font-medium text-black/70 hover:bg-black/5">Regenerar</button>}</div>} />
              <Campo erro={campoInvalido} nome="servicoId" label="Serviço" filhos={<select value={editarProjeto.servicoId ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, servicoId: e.target.value })} className={inputCls}><option value="">Sem serviço associado</option>{servicos.map((s) => <option key={s.id} value={s.slug}>{s.titulo}</option>)}</select>} />
            </div>
            <Campo erro={campoInvalido} nome="tituloEn" label="Título (EN)" filhos={<input value={editarProjeto.tituloEn ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, tituloEn: e.target.value })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="categoria" label="Categoria" obrigatorio filhos={<input value={editarProjeto.categoria} onChange={(e) => setEditarProjeto({ ...editarProjeto, categoria: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="categoriaEn" label="Categoria (EN)" filhos={<input value={editarProjeto.categoriaEn ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, categoriaEn: e.target.value })} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="imagem" label="URL da imagem (opcional)" filhos={<input value={editarProjeto.imagem} onChange={(e) => setEditarProjeto({ ...editarProjeto, imagem: e.target.value })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="objectivo" label="Objectivo" obrigatorio filhos={<textarea value={editarProjeto.objectivo} onChange={(e) => setEditarProjeto({ ...editarProjeto, objectivo: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="objectivoEn" label="Objectivo (EN)" filhos={<textarea value={editarProjeto.objectivoEn ?? ''} onChange={(e) => setEditarProjeto({ ...editarProjeto, objectivoEn: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="solucao" label="Solução (um ponto por linha)" obrigatorio filhos={<textarea value={texto(editarProjeto.solucao)} onChange={(e) => setEditarProjeto({ ...editarProjeto, solucao: linhas(e.target.value) })} rows={4} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="solucaoEn" label="Solução (EN, um ponto por linha)" filhos={<textarea value={texto(editarProjeto.solucaoEn)} onChange={(e) => setEditarProjeto({ ...editarProjeto, solucaoEn: linhas(e.target.value) })} rows={4} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="galeria" label="Galeria (um URL por linha)" filhos={<textarea value={texto(editarProjeto.galeria)} onChange={(e) => setEditarProjeto({ ...editarProjeto, galeria: linhas(e.target.value) })} rows={3} className={inputCls} />} />
            <UploadImagens rotulo="Adicionar imagens à galeria" aoConcluir={(urls) => setEditarProjeto((p) => p ? { ...p, galeria: [...p.galeria.filter(Boolean), ...urls] } : p)} />
            <GaleriaEditor urls={editarProjeto.galeria} onChange={(v) => setEditarProjeto({ ...editarProjeto, galeria: v })} aoPedirRemocao={(indice) => setConfirmarImagem({ tipo: 'galeria', tab: 'projetos', indice })} aoVer={setImagemModal} />
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarProjeto.publicado} onChange={(e) => setEditarProjeto({ ...editarProjeto, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarProjeto(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardar('projetos')} disabled={aGuardar || JSON.stringify(editarProjeto) === snapshotEdicao} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {editarServico && (
        <ModalAcao titulo={editarServico.id ? 'Editar serviço' : 'Novo serviço'} descricao="Preencha os campos do serviço." icone={<BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarServico(null)} largo>
          <div className="grid gap-4 text-sm">
            <div>
              <span className="text-xs font-semibold text-black/55">Imagem *</span>
              <div className="mt-1">
                <ImagemPrincipalEditor url={editarServico.imagem} alt="Imagem do serviço" aoAlterar={(url) => setEditarServico((sv) => sv ? { ...sv, imagem: url } : sv)} aoRemover={() => setConfirmarImagem({ tipo: 'principal', tab: 'servicos' })} />
              </div>
            </div>
            <Campo erro={campoInvalido} nome="imagem" label="URL da imagem (opcional)" filhos={<input value={editarServico.imagem} onChange={(e) => setEditarServico({ ...editarServico, imagem: e.target.value })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="numero" label="Número" obrigatorio filhos={<input value={editarServico.numero} onChange={(e) => setEditarServico({ ...editarServico, numero: e.target.value })} placeholder="01" className={inputCls} />} />
              <Campo erro={campoInvalido} nome="slug" label="Slug (gerado automaticamente)" obrigatorio filhos={<div className="flex gap-2"><input value={editarServico.slug} readOnly placeholder="nome-do-servico" className={`${inputCls} bg-black/[0.03] text-black/55`} />{editarServico.id && <button type="button" onClick={() => setEditarServico({ ...editarServico, slug: slugificar(editarServico.titulo) })} className="shrink-0 cursor-pointer rounded-sm border border-black/15 px-3 text-xs font-medium text-black/70 hover:bg-black/5">Regenerar</button>}</div>} />
            </div>
            <Campo erro={campoInvalido} nome="titulo" label="Título" obrigatorio filhos={<input value={editarServico.titulo} onChange={(e) => setEditarServico({ ...editarServico, titulo: e.target.value, slug: editarServico.id || editarServico.slug ? editarServico.slug : slugificar(e.target.value), href: editarServico.id || editarServico.href ? editarServico.href : `/servicos/${slugificar(e.target.value)}` })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="tituloEn" label="Título (EN)" filhos={<input value={editarServico.tituloEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, tituloEn: e.target.value })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="categoria" label="Categoria" obrigatorio filhos={<input value={editarServico.categoria} onChange={(e) => setEditarServico({ ...editarServico, categoria: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="categoriaEn" label="Categoria (EN)" filhos={<input value={editarServico.categoriaEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, categoriaEn: e.target.value })} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="descricao" label="Descrição" obrigatorio filhos={<textarea value={editarServico.descricao} onChange={(e) => setEditarServico({ ...editarServico, descricao: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="descricaoEn" label="Descrição (EN)" filhos={<textarea value={editarServico.descricaoEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, descricaoEn: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="itens" label="Itens (um por linha)" obrigatorio filhos={<textarea value={texto(editarServico.itens)} onChange={(e) => setEditarServico({ ...editarServico, itens: linhas(e.target.value) })} rows={4} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="itensEn" label="Itens (EN, um por linha)" filhos={<textarea value={texto(editarServico.itensEn)} onChange={(e) => setEditarServico({ ...editarServico, itensEn: linhas(e.target.value) })} rows={4} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="acento" label="Cor de acento" filhos={<select value={editarServico.acento} onChange={(e) => setEditarServico({ ...editarServico, acento: e.target.value })} className={inputCls}>{acentos.map((c) => <option key={c} value={c}>{c.replace('bg-', '')}</option>)}</select>} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="needTitle" label="Título da necessidade" obrigatorio filhos={<input value={editarServico.needTitle} onChange={(e) => setEditarServico({ ...editarServico, needTitle: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="needTitleEn" label="Título da necessidade (EN)" filhos={<input value={editarServico.needTitleEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, needTitleEn: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="needCategory" label="Categoria da necessidade" obrigatorio filhos={<input value={editarServico.needCategory} onChange={(e) => setEditarServico({ ...editarServico, needCategory: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="needCategoryEn" label="Categoria da necessidade (EN)" filhos={<input value={editarServico.needCategoryEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, needCategoryEn: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="serviceTitle" label="Título da secção de serviço" obrigatorio filhos={<input value={editarServico.serviceTitle} onChange={(e) => setEditarServico({ ...editarServico, serviceTitle: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="serviceTitleEn" label="Título da secção de serviço (EN)" filhos={<input value={editarServico.serviceTitleEn ?? ''} onChange={(e) => setEditarServico({ ...editarServico, serviceTitleEn: e.target.value })} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="subtitulo" label="Subtítulo" obrigatorio filhos={<input value={editarServico.subtitulo} onChange={(e) => setEditarServico({ ...editarServico, subtitulo: e.target.value })} className={inputCls} />} />
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarServico.publicado} onChange={(e) => setEditarServico({ ...editarServico, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarServico(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardar('servicos')} disabled={aGuardar || JSON.stringify(editarServico) === snapshotEdicao} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {editarParceiro && (
        <ModalAcao titulo={editarParceiro.id ? 'Editar parceiro' : 'Novo parceiro'} descricao="Preencha os campos do parceiro." icone={<Handshake className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarParceiro(null)} largo>
          <div className="grid gap-4 text-sm">
            <div>
              <span className="text-xs font-semibold text-black/55">Logótipo *</span>
              <div className="mt-1">
                <ImagemPrincipalEditor url={editarParceiro.logo} alt="Logótipo do parceiro" aoAlterar={(url) => setEditarParceiro((p) => p ? { ...p, logo: url } : p)} aoRemover={() => setEditarParceiro((p) => p ? { ...p, logo: '' } : p)} objectFit="contain" />
              </div>
            </div>
            <Campo erro={campoInvalido} nome="logo" label="URL do logótipo (opcional)" filhos={<input value={editarParceiro.logo} onChange={(e) => setEditarParceiro({ ...editarParceiro, logo: e.target.value })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="nome" label="Nome" obrigatorio filhos={<input value={editarParceiro.nome} onChange={(e) => setEditarParceiro({ ...editarParceiro, nome: e.target.value, slug: editarParceiro.id || editarParceiro.slug ? editarParceiro.slug : slugificar(e.target.value) })} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="slug" label="Slug (gerado automaticamente)" obrigatorio filhos={<div className="flex gap-2"><input value={editarParceiro.slug} readOnly placeholder="nome-do-parceiro" className={`${inputCls} bg-black/[0.03] text-black/55`} />{editarParceiro.id && <button type="button" onClick={() => setEditarParceiro({ ...editarParceiro, slug: slugificar(editarParceiro.nome) })} className="shrink-0 cursor-pointer rounded-sm border border-black/15 px-3 text-xs font-medium text-black/70 hover:bg-black/5">Regenerar</button>}</div>} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="categoria" label="Categoria" obrigatorio filhos={<input value={editarParceiro.categoria} onChange={(e) => setEditarParceiro({ ...editarParceiro, categoria: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="categoriaEn" label="Categoria (EN)" filhos={<input value={editarParceiro.categoriaEn ?? ''} onChange={(e) => setEditarParceiro({ ...editarParceiro, categoriaEn: e.target.value })} className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="descricao" label="Descrição" obrigatorio filhos={<textarea value={editarParceiro.descricao} onChange={(e) => setEditarParceiro({ ...editarParceiro, descricao: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="descricaoEn" label="Descrição (EN)" filhos={<textarea value={editarParceiro.descricaoEn ?? ''} onChange={(e) => setEditarParceiro({ ...editarParceiro, descricaoEn: e.target.value })} rows={3} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="url" label="Site do parceiro (URL)" obrigatorio filhos={<input value={editarParceiro.url} onChange={(e) => setEditarParceiro({ ...editarParceiro, url: e.target.value })} className={inputCls} />} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="contactEmail" label="Email de contacto" obrigatorio filhos={<input type="email" value={editarParceiro.contactEmail} onChange={(e) => setEditarParceiro({ ...editarParceiro, contactEmail: e.target.value })} className={inputCls} />} />
              <Campo erro={campoInvalido} nome="contactPhone" label="Telefone de contacto" obrigatorio filhos={<input value={editarParceiro.contactPhone} onChange={(e) => setEditarParceiro({ ...editarParceiro, contactPhone: e.target.value })} className={inputCls} />} />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarParceiro.publicado} onChange={(e) => setEditarParceiro({ ...editarParceiro, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarParceiro(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardar('parceiros')} disabled={aGuardar || JSON.stringify(editarParceiro) === snapshotEdicao} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {editarTexto && (
        <ModalAcao titulo={editarTexto.id ? 'Editar texto' : 'Novo texto'} descricao="Edite o texto apresentado no site." icone={<Type className="h-5 w-5" aria-hidden="true" />} onFechar={() => setEditarTexto(null)} largo>
          <div className="grid gap-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo erro={campoInvalido} nome="pagina" label="Página" obrigatorio filhos={<input value={editarTexto.pagina} onChange={(e) => {
                const pagina = e.target.value;
                const chave = editarTexto.id ? editarTexto.chave : [slugificar(pagina || 'pagina'), slugificar(editarTexto.titulo || 'texto')].filter(Boolean).join('.');
                setEditarTexto({ ...editarTexto, pagina, chave });
              }} placeholder="home" className={inputCls} />} />
              <Campo erro={campoInvalido} nome="titulo" label="Nome (só para si)" obrigatorio filhos={<input value={editarTexto.titulo} onChange={(e) => {
                const titulo = e.target.value;
                const chave = editarTexto.id ? editarTexto.chave : [slugificar(editarTexto.pagina || 'pagina'), slugificar(titulo || 'texto')].filter(Boolean).join('.');
                setEditarTexto({ ...editarTexto, titulo, chave });
              }} placeholder="Título do herói" className={inputCls} />} />
            </div>
            <Campo erro={campoInvalido} nome="texto" label="Texto (PT)" obrigatorio filhos={<textarea value={editarTexto.texto ?? ''} onChange={(e) => setEditarTexto({ ...editarTexto, texto: e.target.value })} rows={5} className={inputCls} />} />
            <Campo erro={campoInvalido} nome="textoEn" label="Texto (EN)" filhos={<textarea value={editarTexto.textoEn ?? ''} onChange={(e) => setEditarTexto({ ...editarTexto, textoEn: e.target.value })} rows={5} className={inputCls} />} />
            <Campo erro={campoInvalido} label="Imagem (URL, opcional)" filhos={<input value={editarTexto.imagem ?? ''} onChange={(e) => setEditarTexto({ ...editarTexto, imagem: e.target.value })} className={inputCls} />} />
            <UploadImagens multiplos={false} rotulo="Enviar imagem (opcional)" aoConcluir={(urls) => setEditarTexto((t) => t ? { ...t, imagem: urls[0] } : t)} />
            <PrevisaoImagem url={editarTexto.imagem ?? ''} alt="Pré-visualização da imagem do texto" aoRemover={() => setConfirmarImagem({ tipo: 'principal', tab: 'textos' })} aoVer={setImagemModal} />
            <label className="inline-flex items-center gap-2 text-sm text-black/75"><input type="checkbox" checked={editarTexto.publicado} onChange={(e) => setEditarTexto({ ...editarTexto, publicado: e.target.checked })} /> Publicado no site</label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditarTexto(null)} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => void guardar('textos')} disabled={aGuardar || JSON.stringify(editarTexto) === snapshotEdicao} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/45">{aGuardar && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
            </div>
          </div>
        </ModalAcao>
      )}

      {modalLimpar && (
        <ModalAcao titulo="Limpar todo o conteúdo" descricao="Esta acção apaga o conteúdo do CMS (páginas, artigos, projectos, serviços, parceiros e textos) e só pode ser feita uma vez." icone={<AlertCircle className="h-5 w-5" aria-hidden="true" />} onFechar={() => { if (!aLimpar) { setModalLimpar(false); setSenhaLimpar(''); } }}>
          <div className="space-y-4 text-sm">
            <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
              <p className="font-semibold">Atenção: acção permanente e única.</p>
              <p className="mt-1 text-rose-700">Depois de confirmar, não será possível repetir esta limpeza.</p>
            </div>
            <label className="block">
              <span className="text-xs font-semibold text-black/55">Confirme com a sua palavra-passe</span>
              <input type="password" value={senhaLimpar} onChange={(e) => setSenhaLimpar(e.target.value)} className="mt-1 w-full rounded-sm border border-black/15 px-3 py-2.5 outline-none focus:border-rose-600" placeholder="Palavra-passe" autoComplete="current-password" />
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => { setModalLimpar(false); setSenhaLimpar(''); }} disabled={aLimpar} className="cursor-pointer rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-black/70 hover:bg-black/5 disabled:opacity-60">Cancelar</button>
              <button type="button" onClick={() => void limparTodoConteudo()} disabled={aLimpar || !senhaLimpar.trim()} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60">
                {aLimpar && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Limpar conteúdo
              </button>
            </div>
          </div>
        </ModalAcao>
      )}

      {imagemModal && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/85 p-4" onClick={() => setImagemModal(null)} role="dialog" aria-modal="true">
          <button type="button" onClick={() => setImagemModal(null)} className="absolute right-4 top-4 z-10 cursor-pointer rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20" aria-label="Fechar">Fechar</button>
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagemModal} alt="Pré-visualização" className="h-full w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
