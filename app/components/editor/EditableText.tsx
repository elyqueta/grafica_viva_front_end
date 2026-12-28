'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useEditor } from './ContentProvider';
import { useI18n } from '../../lib/LanguageContext';
import type { CampoTexto } from '../../lib/editor-types';

type Tamanhos = { P: string; M: string; G: string };

type Props = {
  id: string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  children: string;
  tipo?: 'texto' | 'botao';
  tamanhos?: Tamanhos;
  /** classes a remover quando há override de tamanho (o componente aplica as de `tamanhos`) */
  classNameTamanho?: string;
  style?: React.CSSProperties;
};

function classesEstilo(campo: CampoTexto | undefined, tamanhos?: Tamanhos, classNameTamanho?: string) {
  const extra: string[] = [];
  let remove = '';
  if (campo?.tamanho && tamanhos) {
    extra.push(tamanhos[campo.tamanho]);
    remove = classNameTamanho ?? '';
  }
  if (campo?.peso === 'negrito') extra.push('font-bold');
  if (campo?.peso === 'normal') extra.push('font-normal');
  if (campo?.italico === true) extra.push('italic');
  if (campo?.italico === false) extra.push('not-italic');
  return { extra: extra.join(' '), remove };
}

function juntarClasses(base: string, extra: string, remove: string) {
  let b = base;
  if (remove) {
    const remover = new Set(remove.split(/\s+/).filter(Boolean));
    b = b.split(/\s+/).filter((c) => !remover.has(c)).join(' ');
  }
  return [b, extra].filter(Boolean).join(' ').trim();
}

export default function EditableText({ id, as = 'span', className = '', children, tipo = 'texto', tamanhos, classNameTamanho, style }: Props) {
  const editor = useEditor();
  const { locale } = useI18n();
  const ref = useRef<HTMLElement | null>(null);
  const [hover, setHover] = useState(false);

  const campo = editor?.obterTexto(id);
  const valor = (campo?.[locale] ?? (locale === 'pt' ? campo?.pt : campo?.en) ?? '').trim();
  const texto = valor || children;

  const { extra, remove } = useMemo(() => classesEstilo(campo, tamanhos, classNameTamanho), [campo, tamanhos, classNameTamanho]);
  const classeFinal = juntarClasses(className, extra, remove);

  const estiloCor = { ...(style ?? {}), ...(campo?.cor ? { color: campo.cor } : {}) };

  if (!editor?.modoEdicao) {
    return React.createElement(as, { className: `${classeFinal} transition-[font-size,color,line-height,letter-spacing] duration-500 ease-out`, style: Object.keys(estiloCor).length ? estiloCor : undefined }, texto);
  }

  return React.createElement(
    as,
    {
      ref,
      className: `${classeFinal} pointer-events-auto cursor-pointer relative outline-none transition-all duration-500 ease-out ${hover ? 'ring-2 ring-dashed ring-rose-600 ring-offset-2 ring-offset-amber-50 bg-rose-600/5' : 'ring-1 ring-dashed ring-black/10 ring-offset-1 ring-offset-transparent'}`,
      style: estiloCor,
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const el = ref.current;
        if (el) editor.seleccionar(id, tipo, el, undefined, texto);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const el = ref.current;
          if (el) editor.seleccionar(id, tipo, el, undefined, texto);
        }
      },
      tabIndex: 0,
      role: 'button',
      'aria-label': `Editar: ${id}`,
      'data-editor-id': id,
      title: tipo === 'botao' ? 'Editar botão' : 'Editar texto',
    },
    texto,
  );
}
