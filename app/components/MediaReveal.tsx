'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ImagePlus } from 'lucide-react';

type MediaRevealProps = {
  poster: string;
  videoSrc?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain' | 'contain-mobile';
};

export default function MediaReveal({
  poster,
  videoSrc,
  alt,
  className = '',
  priority = false,
  fit = 'cover',
}: MediaRevealProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [tentouUnoptimized, setTentouUnoptimized] = useState(false);
  const [permitirVideo, setPermitirVideo] = useState(false);
  const ctxRef = useRef<gsap.Context | null>(null);

  const posterValido = typeof poster === 'string' && poster.trim().length > 0;

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as any).connection;
    const saveData = !!conn?.saveData;
    const slow = ['slow-2g', '2g'].includes(conn?.effectiveType);
    setPermitirVideo(!(mobile || reduced || saveData || slow));
  }, []);

  useEffect(() => {
    setImageFailed(!posterValido);
    setImageLoaded(false);
    setTentouUnoptimized(false);
  }, [poster, posterValido]);

  useEffect(() => {
    if (!videoSrc || videoFailed || !permitirVideo) return;

    const video = videoRef.current;
    if (!video) return;

    ctxRef.current = gsap.context(() => {
      const play = async () => {
        try {
          await video.play();
        } catch {
          // autoplay bloqueado, mantém o poster visível
        }
      };

      const mostrarVideo = () => {
        const v = videoRef.current;
        if (!v || v.readyState < 3) return;

        if (imageRef.current && imageLoaded && !imageFailed) {
          gsap.to(v, { opacity: 1, duration: 0.8, ease: 'power2.out' });
          gsap.to(imageRef.current, { opacity: 0, duration: 0.8, ease: 'power2.out' });
        } else {
          // sem poster válido/carregado: mostra o vídeo suavemente quando pronto
          gsap.to(v, { opacity: 1, duration: 0.8, ease: 'power2.out' });
        }
      };

      const onCanPlayThrough = () => {
        play().then(mostrarVideo).catch(() => {});
      };

      const onError = () => {
        setVideoFailed(true);
        if (imageRef.current) {
          gsap.to(imageRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' });
        }
      };

      const timeout = window.setTimeout(() => {
        if (video.readyState >= 3) {
          play().then(mostrarVideo).catch(() => {});
        }
      }, 3000);

      video.addEventListener('canplaythrough', onCanPlayThrough);
      video.addEventListener('error', onError);

      return () => {
        window.clearTimeout(timeout);
        video.removeEventListener('canplaythrough', onCanPlayThrough);
        video.removeEventListener('error', onError);
      };
    });

    return () => {
      ctxRef.current?.revert();
    };
  }, [videoSrc, videoFailed, imageLoaded, imageFailed, permitirVideo]);

  const showVideo = !!(videoSrc && !videoFailed && permitirVideo);
  const showPlaceholder = imageFailed && !showVideo;

  return (
    <div className={`absolute inset-0 bg-stone-200 ${className}`}>
      {imageFailed ? (
        showPlaceholder ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 text-black/40">
            <ImagePlus className="h-8 w-8 text-black/20" aria-hidden="true" />
            <span className="text-xs font-medium">Imagem indisponível</span>
          </div>
        ) : null
      ) : posterValido ? (
        <>
          {fit === 'contain' && (
            <Image
              src={poster}
              alt=""
              fill
              aria-hidden="true"
              sizes="100vw"
              className="absolute inset-0 scale-110 object-cover blur-2xl opacity-40"
              unoptimized={tentouUnoptimized}
            />
          )}
          <Image
            ref={imageRef}
            src={poster}
            alt={alt}
            fill
            priority={priority}
            sizes="100vw"
            className={`absolute inset-0 ${fit === 'contain' ? 'object-contain' : fit === 'contain-mobile' ? 'object-contain sm:object-cover' : 'object-cover'}`}
            style={{ opacity: imageLoaded ? 1 : 1 }}
            unoptimized={tentouUnoptimized}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              if (!tentouUnoptimized) {
                setTentouUnoptimized(true);
                return;
              }
              setImageFailed(true);
            }}
          />
        </>
      ) : null}
      {showVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover opacity-0"
          onError={() => setVideoFailed(true)}
        />
      )}
    </div>
  );
}
