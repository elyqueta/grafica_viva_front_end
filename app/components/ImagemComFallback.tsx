'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';

type Props = Omit<ImageProps, 'onError'> & {
  fallbackClassName?: string;
};

export default function ImagemComFallback({ fallbackClassName = '', className = '', alt, fill, src, ...props }: Props) {
  const [erro, setErro] = useState(false);
  const [tentouUnoptimized, setTentouUnoptimized] = useState(false);
  const srcStr = typeof src === 'string' ? src : (src as any)?.src ?? '';

  useEffect(() => {
    setErro(false);
    setTentouUnoptimized(false);
  }, [srcStr]);

  if (erro || !srcStr.trim()) {
    if (fill) {
      return (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 text-black/60 ${fallbackClassName}`}>
          <ImagePlus className="h-7 w-7 text-black/25" aria-hidden="true" />
          <span className="text-[11px] font-medium">Imagem indisponível</span>
        </div>
      );
    }
    return (
      <div className={`flex h-full min-h-[3rem] w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 text-black/60 ${fallbackClassName}`}>
        <ImagePlus className="h-5 w-5 text-black/25" aria-hidden="true" />
        <span className="text-[10px] font-medium">Imagem indisponível</span>
      </div>
    );
  }

  return (
    <Image
      {...props}
      src={src}
      fill={fill}
      alt={alt}
      className={className}
      unoptimized={props.unoptimized || tentouUnoptimized}
      onError={() => {
        if (!tentouUnoptimized && !props.unoptimized) {
          setTentouUnoptimized(true);
          return;
        }
        setErro(true);
      }}
    />
  );
}
