"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import ImagemComFallback from '../ImagemComFallback';
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../../lib/LanguageContext";
import { useEditor } from "../editor/ContentProvider";
import EditableText from "../editor/EditableText";
import PlaceholderImagem from "../editor/PlaceholderImagem";

gsap.registerPlugin(ScrollTrigger);

export default function AboutBio() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const modoEmbutido = editor?.modoEmbutido ?? false;

  const servicesPreview = t.pages.about.bioServices.map((service, index) => ({
    number: String(index + 1).padStart(2, "0"),
    ...service,
  }));

  const img1Id = "pages.about.bioImage1";
  const img2Id = "pages.about.bioImage2";
  const img1Default = "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80";
  const img2Default = "https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=600&q=80";
  const img1Override = editor?.obterImagem(img1Id);
  const img2Override = editor?.obterImagem(img2Id);
  const img1Url = img1Override && 'url' in img1Override ? img1Override.url : undefined;
  const img2Url = img2Override && 'url' in img2Override ? img2Override.url : undefined;
  const img1Final = img1Url === null ? null : (img1Url || img1Default);
  const img2Final = img2Url === null ? null : (img2Url || img2Default);
  const alt1 = (editor?.obterTexto('pages.about.bioImage1Alt')?.[locale] || '').trim() || t.pages.about.bioImage1Alt;
  const alt2 = (editor?.obterTexto('pages.about.bioImage2Alt')?.[locale] || '').trim() || t.pages.about.bioImage2Alt;

  function estiloImagem(override: { altura?: 'P' | 'M' | 'G'; largura?: 'P' | 'M' | 'G' } | undefined) {
    const altura = override?.altura;
    const largura = override?.largura;
    const maxW = largura === 'P' ? '12rem' : largura === 'G' ? '28rem' : largura === 'M' ? '20rem' : undefined;
    const h = altura === 'P' ? '14rem' : altura === 'G' ? '30rem' : altura === 'M' ? '22rem' : undefined;
    return { maxW, h };
  }
  const img1Estilo = estiloImagem(img1Override);
  const img2Estilo = estiloImagem(img2Override);

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-bio-reveal]", {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });

      gsap.from("[data-bio-image]", {
        opacity: 0,
        y: 30,
        rotate: 0,
        scale: 0.94,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
      });

      gsap.from("[data-services-item]", {
        opacity: 0,
        y: 16,
        duration: 0.5,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: "[data-services-list]", start: "top 85%" },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-4xl text-center">
        <div data-bio-reveal>
          <EditableText id="pages.about.bioLabel" as="p" className="text-xs font-semibold tracking-widest text-black/60">
            {t.pages.about.bioLabel}
          </EditableText>
        </div>
        <div data-bio-reveal>
          <EditableText id="pages.about.bioP1" as="p" className="mt-6 text-lg leading-relaxed text-black/70 sm:text-xl" tamanhos={{ P: 'text-base sm:text-lg', M: 'text-lg sm:text-xl', G: 'text-xl sm:text-2xl' }} classNameTamanho="text-lg sm:text-xl">
            {t.pages.about.bioP1}
          </EditableText>
        </div>
        <div data-bio-reveal>
          <EditableText id="pages.about.bioP2" as="p" className="mt-4 text-lg leading-relaxed text-black/70 sm:text-xl" tamanhos={{ P: 'text-base sm:text-lg', M: 'text-lg sm:text-xl', G: 'text-xl sm:text-2xl' }} classNameTamanho="text-lg sm:text-xl">
            {t.pages.about.bioP2}
          </EditableText>
        </div>
      </div>

      <div className="mx-auto mt-20 grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-3 lg:gap-8">
        <div data-bio-image className="relative mx-auto w-48 overflow-hidden bg-white sm:w-56 lg:mx-0 lg:w-full" style={{ maxWidth: img1Estilo.maxW, width: img1Estilo.maxW ? '100%' : undefined }}>
          {img1Final ? (
            <ImagemComFallback src={img1Final} alt={alt1} width={600} height={720} className={`w-full object-cover ${img1Estilo.h ? '' : 'h-auto'}`} style={img1Estilo.h ? { height: img1Estilo.h } : undefined} />
          ) : (
            <div className="relative aspect-[5/6] w-full" style={img1Estilo.h ? { height: img1Estilo.h, aspectRatio: 'auto' } : undefined}><PlaceholderImagem modoEdicao={modoEdicao} /></div>
          )}
          {modoEdicao && (
            <>
              <button type="button" data-editor-allow="true" aria-label="Editar imagem" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar(img1Id, 'imagem', e.currentTarget as HTMLElement, img1Final ?? null); }} className="absolute inset-0 z-20 cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-600/70" title="Editar imagem" />
              <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.about.bioImage1Alt', 'texto', e.currentTarget as HTMLElement, undefined, alt1); }} className="absolute bottom-2 left-2 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-black shadow-sm hover:bg-white">Texto da imagem</button>
            </>
          )}
        </div>

        <div className="text-center">
          <div data-bio-reveal>
            <EditableText id="pages.about.bioWhatLabel" as="p" className="text-xs font-semibold tracking-widest text-black/60">
              {t.pages.about.bioWhatLabel}
            </EditableText>
          </div>
          <div data-bio-reveal>
            <EditableText id="pages.about.bioP3" as="p" className="mt-6 text-base leading-relaxed text-black/70 sm:text-lg" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">
              {t.pages.about.bioP3}
            </EditableText>
          </div>
          <div data-bio-reveal>
            <EditableText id="pages.about.bioP4" as="p" className="mt-4 text-base leading-relaxed text-black/70 sm:text-lg" tamanhos={{ P: 'text-sm sm:text-base', M: 'text-base sm:text-lg', G: 'text-lg sm:text-xl' }} classNameTamanho="text-base sm:text-lg">
              {t.pages.about.bioP4}
            </EditableText>
          </div>
        </div>

        <div data-bio-image className="relative mx-auto w-48 overflow-hidden bg-white shadow-sm sm:w-56 lg:mx-0 lg:ml-auto lg:w-full" style={{ maxWidth: img2Estilo.maxW, width: img2Estilo.maxW ? '100%' : undefined }}>
          {img2Final ? (
            <ImagemComFallback src={img2Final} alt={alt2} width={600} height={720} className={`w-full object-cover ${img2Estilo.h ? '' : 'h-auto'}`} style={img2Estilo.h ? { height: img2Estilo.h } : undefined} />
          ) : (
            <div className="relative aspect-[5/6] w-full" style={img2Estilo.h ? { height: img2Estilo.h, aspectRatio: 'auto' } : undefined}><PlaceholderImagem modoEdicao={modoEdicao} /></div>
          )}
          {modoEdicao && (
            <>
              <button type="button" data-editor-allow="true" aria-label="Editar imagem" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar(img2Id, 'imagem', e.currentTarget as HTMLElement, img2Final ?? null); }} className="absolute inset-0 z-20 cursor-pointer ring-inset transition-all hover:ring-2 hover:ring-dashed hover:ring-rose-600/70" title="Editar imagem" />
              <button type="button" data-editor-allow="true" onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionar('pages.about.bioImage2Alt', 'texto', e.currentTarget as HTMLElement, undefined, alt2); }} className="absolute bottom-2 left-2 z-40 cursor-pointer rounded-full border border-black/15 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-black shadow-sm hover:bg-white">Texto da imagem</button>
            </>
          )}
        </div>
      </div>

      <div data-services-list className="mx-auto mt-24 max-w-3xl">
        <div className="divide-y divide-black/10 border-y border-black/10">
          {servicesPreview.map((service, index) => (
            <div
              key={service.number}
              data-services-item
              className="flex items-baseline gap-4 py-5"
            >
              <span className="text-xs text-black/60">{service.number}</span>
              <div>
                <EditableText id={`pages.about.bioServices.${index}.title`} as="p" className="text-lg font-semibold text-black sm:text-xl" tamanhos={{ P: 'text-base sm:text-lg', M: 'text-lg sm:text-xl', G: 'text-xl sm:text-2xl' }} classNameTamanho="text-lg sm:text-xl">
                  {service.title}
                </EditableText>
                <EditableText id={`pages.about.bioServices.${index}.category`} as="p" className="text-sm text-black/50" tamanhos={{ P: 'text-xs', M: 'text-sm', G: 'text-base' }} classNameTamanho="text-sm">
                  {service.category}
                </EditableText>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/servicos"
            onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
            className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-2.5 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <EditableText id="pages.about.bioCta" as="span" tipo="botao">{t.pages.about.bioCta}</EditableText>
          </Link>
        </div>
      </div>
    </section>
  );
}
