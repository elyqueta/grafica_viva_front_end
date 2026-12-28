'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import AccordionGallery from './AccordionGallery/AccordionGallery';

type Imagem = { src: string; alt?: string; legenda?: string };

type Props = {
  imagens: Imagem[];
  className?: string;
  alturaDesktop?: number;
};

export default function GaleriaImagens({ imagens, className = '', alturaDesktop = 480 }: Props) {
  const [aberta, setAberta] = useState<number | null>(null);
  const [direcao, setDirecao] = useState<1 | -1>(1);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const ir = (delta: number) => {
    setDirecao(delta > 0 ? 1 : -1);
    setAberta((i) => {
      if (i === null) return i;
      const next = (i + delta + imagens.length) % imagens.length;
      const el = scrollerRef.current;
      if (el) el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      return next;
    });
  };

  useEffect(() => {
    if (aberta === null) return;
    // posiciona no item aberto ao entrar
    requestAnimationFrame(() => {
      const el = scrollerRef.current;
      if (el) el.scrollLeft = aberta * el.clientWidth;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta !== null]);

  useEffect(() => {
    if (aberta === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberta(null);
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    }
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [aberta, imagens.length]);

  if (imagens.length === 0) return null;

  return (
    <div className={className}>
      {/* Desktop: efeito acordeão/expansão */}
      <div className="hidden md:block">
        <AccordionGallery
          items={imagens.map((img) => ({ image: img.src, alt: img.alt || '', label: '' }))}
          defaultIndex={Math.min(2, imagens.length - 1)}
          expandRatio={0.52}
          trigger="hover"
          overlayColor="#0b0b0c"
          accentColor="#e11d48"
          height={alturaDesktop}
          radius={4}
          gap={10}
          grayscale={true}
          showLabels={false}
          onItemClick={(index) => setAberta(index)}
        />
      </div>

      {/* Mobile: grelha simples (como antes) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:hidden">
        {imagens.map((img, idx) => (
          <button
            key={`${img.src}-${idx}`}
            type="button"
            onClick={() => setAberta(idx)}
            className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-sm"
            aria-label={`Abrir imagem ${idx + 1}`}
          >
            <Image src={img.src} alt={img.alt || ''} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 hover:scale-[1.02]" />
          </button>
        ))}
      </div>

      {aberta !== null && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Imagem ampliada" onClick={() => setAberta(null)}>
          <button type="button" onClick={(e) => { e.stopPropagation(); setAberta(null); }} className="absolute right-4 top-4 z-20 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
          {imagens.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); ir(-1); }} className="absolute left-3 top-1/2 z-20 inline-flex -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6" aria-label="Imagem anterior">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); ir(1); }} className="absolute right-3 top-1/2 z-20 inline-flex -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6" aria-label="Imagem seguinte">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div className="relative h-[82vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <div
              ref={scrollerRef}
              className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onScroll={(e) => {
                const el = e.currentTarget;
                const idx = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
                if (idx !== aberta && idx >= 0 && idx < imagens.length) setAberta(idx);
              }}
            >
              {imagens.map((img, idx) => (
                <div key={`${img.src}-${idx}`} className="relative h-full min-w-full snap-center">
                  <div className="absolute inset-0 px-2 pb-10 sm:px-10">
                    <div className="relative h-full w-full">
                      <Image src={img.src} alt={img.alt || img.legenda || ''} fill sizes="100vw" className="object-contain" priority={Math.abs(idx - (aberta ?? 0)) <= 1} />
                    </div>
                  </div>
                  {img.legenda && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-6">
                      <p className="max-w-3xl rounded-sm bg-black/45 px-3 py-2 text-center text-xs leading-relaxed text-white/90 sm:text-sm">{img.legenda}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {imagens.length > 1 && (
              <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
                {imagens.map((_, idx) => (
                  <span key={idx} className={`h-1.5 w-1.5 rounded-full ${idx === aberta ? 'bg-white' : 'bg-white/35'}`} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
