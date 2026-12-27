'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import AccordionGallery from './AccordionGallery/AccordionGallery';

type Imagem = { src: string; alt?: string };

type Props = {
  imagens: Imagem[];
  className?: string;
  alturaDesktop?: number;
};

export default function GaleriaImagens({ imagens, className = '', alturaDesktop = 480 }: Props) {
  const [aberta, setAberta] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (aberta === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberta(null);
      if (e.key === 'ArrowRight') setAberta((i) => (i === null ? i : (i + 1) % imagens.length));
      if (e.key === 'ArrowLeft') setAberta((i) => (i === null ? i : (i - 1 + imagens.length) % imagens.length));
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
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label="Imagem ampliada" onClick={() => setAberta(null)}>
          <button type="button" onClick={(e) => { e.stopPropagation(); setAberta(null); }} className="absolute right-4 top-4 z-10 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
          {imagens.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); setAberta((i) => (i === null ? i : (i - 1 + imagens.length) % imagens.length)); }} className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6 sm:inline-flex" aria-label="Imagem anterior">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setAberta((i) => (i === null ? i : (i + 1) % imagens.length)); }} className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6 sm:inline-flex" aria-label="Imagem seguinte">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div
            className="relative h-[80vh] w-full max-w-6xl touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const delta = endX - touchStartX;
              if (Math.abs(delta) > 40) {
                setAberta((i) => {
                  if (i === null) return i;
                  return delta < 0 ? (i + 1) % imagens.length : (i - 1 + imagens.length) % imagens.length;
                });
              }
              setTouchStartX(null);
            }}
          >
            <Image src={imagens[aberta].src} alt={imagens[aberta].alt || ''} fill sizes="100vw" className="object-contain" priority />
          </div>
        </div>
      )}
    </div>
  );
}
