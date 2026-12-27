'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

type Props = Omit<ImageProps, 'onError'> & {
  fallbackClassName?: string;
};

export default function ImagemComFallback({ fallbackClassName = '', className = '', alt, fill, ...props }: Props) {
  const [erro, setErro] = useState(false);

  if (erro) {
    if (fill) {
      return (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 text-black/35 ${fallbackClassName}`}>
          <ImagePlus className="h-7 w-7 text-black/20" aria-hidden="true" />
          <span className="text-[11px] font-medium">Imagem indisponível</span>
        </div>
      );
    }
    return (
      <div className={`flex min-h-[8rem] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 text-black/35 ${fallbackClassName}`} style={{ aspectRatio: '4 / 5' }}>
        <ImagePlus className="h-7 w-7 text-black/20" aria-hidden="true" />
        <span className="text-[11px] font-medium">Imagem indisponível</span>
      </div>
    );
  }

  return (
    <Image
      {...props}
      fill={fill}
      alt={alt}
      className={className}
      onError={() => setErro(true)}
    />
  );
}
