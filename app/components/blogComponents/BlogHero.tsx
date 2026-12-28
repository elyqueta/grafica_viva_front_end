'use client';

import { useI18n } from '../../lib/LanguageContext';
import EditableText from '../editor/EditableText';
import { useEditor } from '../editor/ContentProvider';

export default function BlogHero() {
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;

  return (
    <section className="relative w-full bg-amber-50 px-6 pt-36 lg:px-10 lg:pt-44">
      <div className="mx-auto max-w-4xl">
        <EditableText
          id="pages.blog.label"
          as="p"
          className={`text-xs font-semibold tracking-widest text-black/40 ${modoEmbutido ? '' : 'fade-up-soft'}`}
          style={modoEmbutido ? undefined : { animationDelay: '40ms' }}
        >
          {t.pages.blog.label}
        </EditableText>
        <EditableText
          id="pages.blog.title"
          as="h1"
          className={`mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl ${modoEmbutido ? '' : 'fade-up-soft'}`}
          style={modoEmbutido ? undefined : { animationDelay: '120ms' }}
          tamanhos={{ P: 'text-2xl sm:text-3xl lg:text-4xl', M: 'text-3xl sm:text-4xl lg:text-5xl', G: 'text-4xl sm:text-5xl lg:text-6xl' }}
          classNameTamanho="text-3xl sm:text-4xl lg:text-5xl"
        >
          {t.pages.blog.title}
        </EditableText>
        <EditableText
          id="pages.blog.subtitle"
          as="p"
          className={`mt-4 text-base leading-relaxed text-black/60 sm:text-lg ${modoEmbutido ? '' : 'fade-up-soft'}`}
          style={modoEmbutido ? undefined : { animationDelay: '200ms' }}
          tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }}
          classNameTamanho="text-base sm:text-lg"
        >
          {t.pages.blog.subtitle}
        </EditableText>
      </div>
    </section>
  );
}
