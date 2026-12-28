'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Check, FileImage, UploadCloud } from 'lucide-react';

type Estado = 'enviando' | 'concluido' | 'erro';
type Item = {
  id: string;
  nome: string;
  estado: Estado;
  progresso: number;
  erro?: string;
  ficheiro: File;
};

type UploadImagensProps = {
  /** Chamado uma vez por imagem logo que o envio individual termina com sucesso. */
  aoConcluir: (urls: string[]) => void;
  multiplos?: boolean;
  rotulo?: string;
};

/**
 * Zona de arrasto com a transição "File dropzone" (transitions.dev).
 * Cada ficheiro é enviado numa requisição separada: uma falha não afecta
 * os restantes nem interrompe a fila.
 */
export function UploadImagens({ aoConcluir, multiplos = true, rotulo = 'Arraste imagens para aqui ou clique para escolher' }: UploadImagensProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  const [arrastar, setArrastar] = useState(false);
  const [itens, setItens] = useState<Item[]>([]);

  function actualizar(id: string, patch: Partial<Item>) {
    setItens((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function enviarUm(ficheiro: File, idExistente?: string) {
    const id = idExistente ?? `f-${++seq.current}`;
    setItens((prev) => {
      const existe = prev.some((i) => i.id === id);
      if (existe) return prev.map((i) => i.id === id ? { ...i, estado: 'enviando', progresso: 0, erro: undefined } : i);
      return [...prev.slice(-5), { id, nome: ficheiro.name, estado: 'enviando', progresso: 0, ficheiro }];
    });

    const form = new FormData();
    form.set('ficheiro', ficheiro);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/v1/conteudos/imagens');
    xhr.withCredentials = true;

    xhr.upload.onprogress = (evento) => {
      if (evento.lengthComputable) {
        const pct = evento.loaded >= evento.total ? 92 : Math.min(Math.round((evento.loaded / evento.total) * 90), 90);
        actualizar(id, { progresso: pct });
      }
    };
    xhr.upload.onload = () => {
      actualizar(id, { progresso: 95 });
    };

    xhr.onload = () => {
      if (xhr.status === 401) {
        router.replace('/cpn/entrar');
        return;
      }
      let resposta: { dados?: { url?: string }; message?: string; titulo?: string } = {};
      try { resposta = JSON.parse(xhr.responseText) as typeof resposta; } catch { /* resposta inválida */ }
      const url = resposta.dados?.url;
      if (xhr.status >= 200 && xhr.status < 300 && url) {
        actualizar(id, { estado: 'concluido', progresso: 100 });
        aoConcluir([url]);
      } else {
        actualizar(id, {
          estado: 'erro',
          progresso: 100,
          erro: resposta.message ?? resposta.titulo ?? 'O envio desta imagem falhou. Tente novamente.',
        });
      }
    };

    xhr.onerror = () => {
      actualizar(id, { estado: 'erro', progresso: 100, erro: 'Falha de ligação ao enviar esta imagem.' });
    };

    xhr.send(form);
  }

  function adicionar(lista: FileList | null) {
    if (!lista?.length) return;
    const ficheiros = Array.from(lista);
    (multiplos ? ficheiros : ficheiros.slice(0, 1)).forEach((f) => enviarUm(f));
    if (inputRef.current) inputRef.current.value = '';
  }

  function tentarNovamente(item: Item) {
    enviarUm(item.ficheiro, item.id);
  }

  return (
    <div>
      <div
        className="t-dropzone"
        role="button"
        tabIndex={0}
        aria-label={rotulo}
        data-drag-over={arrastar ? '' : undefined}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => { e.preventDefault(); setArrastar(true); }}
        onDragLeave={(e) => { e.preventDefault(); setArrastar(false); }}
        onDrop={(e) => { e.preventDefault(); setArrastar(false); adicionar(e.dataTransfer.files); }}
      >
        <span className="t-dropzone-icon">
          <UploadCloud className="h-6 w-6 text-black/55" aria-hidden="true" />
        </span>
        <span className="mt-2 text-xs font-semibold text-black/75">{rotulo}</span>
        <span className="mt-0.5 text-[11px] text-black/45">JPG, PNG, WebP, GIF ou AVIF até 5 MB</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple={multiplos}
          className="hidden"
          onChange={(e) => adicionar(e.target.files)}
        />
      </div>

      {itens.length > 0 && (
        <div className="t-dropzone-files t-dropzone-lista" aria-live="polite">
          {itens.map((item) => (
            <div
              key={item.id}
              className="t-dropzone-file"
              data-state="open"
              data-done={item.estado !== 'enviando' ? '' : undefined}
              data-estado={item.estado}
            >
              <div className="t-dropzone-row min-h-[56px] items-start py-2">
                <FileImage className="mt-0.5 h-4 w-4 shrink-0 text-black/45" aria-hidden="true" />
                <div className="t-dropzone-meta min-w-0">
                  <div className="t-dropzone-name truncate text-xs font-medium text-black/80">{item.nome}</div>
                  {item.erro ? (
                    <div className="mt-1 space-y-2">
                      <div className="whitespace-normal break-words text-[11px] leading-4 text-rose-600">{item.erro}</div>
                      <button type="button" onClick={() => tentarNovamente(item)} className="inline-flex cursor-pointer rounded-full border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">
                        Tentar novamente
                      </button>
                    </div>
                  ) : (
                    <div className="t-dropzone-bar mt-1"><i style={{ scale: `${item.progresso / 100} 1` }} /></div>
                  )}
                </div>
                <div className="t-dropzone-status shrink-0">
                  <span className="t-dropzone-pct">{item.progresso >= 92 && item.estado === 'enviando' ? 'A processar...' : `${item.progresso}%`}</span>
                  <Check className="t-dropzone-check h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <AlertCircle className="t-dropzone-erro h-4 w-4 text-rose-600" aria-hidden="true" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
