'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type Partner } from '../../data/partners';
import { fetchParceiros } from '../../lib/cms';
import { useI18n } from '../../lib/LanguageContext';
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

type PartnersProps = {
  sectionId?: string;
};

export default function Partners({ sectionId }: PartnersProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const draggedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  const [basePartners, setBasePartners] = useState<Partner[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [maskPct, setMaskPct] = useState('6%');

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const apply = () => setMaskPct(mq.matches ? '12%' : '6%');
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => { fetchParceiros().then((d) => setBasePartners(Array.isArray(d) ? d : [])).catch(() => undefined).finally(() => setCarregando(false)); }, []);

  useEffect(() => {
    if (!sectionRef.current || basePartners.length === 0 || modoEmbutido) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-partners-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [basePartners, modoEmbutido]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || basePartners.length === 0 || modoEdicao) return;

    const speed = 40; // px por segundo

    const halfWidth = () => el.scrollWidth / 2;

    const normalizar = () => {
      const half = halfWidth();
      if (half <= 0) return;
      // mantém pos dentro de [0, half)
      while (posRef.current >= half) posRef.current -= half;
      while (posRef.current < 0) posRef.current += half;
    };

    const tick = (time: number) => {
      if (lastTimeRef.current == null) lastTimeRef.current = time;
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = time;

      if (!pausedRef.current && !draggingRef.current) {
        posRef.current += speed * dt;
        normalizar();
        el.scrollLeft = posRef.current;
      } else {
        // quando manual/pausado, sincroniza a partir do scroll real
        posRef.current = el.scrollLeft;
        normalizar();
        // não força scrollLeft aqui para não lutar com o scroll nativo
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTimeRef.current = null;
    };
  }, [basePartners, modoEdicao]);

  if (basePartners.length === 0) return null;

  const partners = basePartners.map((p) => {
    const override = editor?.obterImagemRegisto('parceiros', p.slug, 'logo');
    const logo = override === null ? null : (override || p.logo);
    return { ...p, logo };
  });
  const loopItems = [...partners, ...partners];

  function pausar() {
    pausedRef.current = true;
    if (resumeTimerRef.current) { window.clearTimeout(resumeTimerRef.current); resumeTimerRef.current = null; }
  }
  function retomarComAtraso() {
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      pausedRef.current = false;
      resumeTimerRef.current = null;
    }, 2000);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return; // touch usa scroll nativo
    const el = scrollRef.current;
    if (!el) return;
    draggingRef.current = false;
    draggedRef.current = false;
    pausedRef.current = true;
    if (resumeTimerRef.current) { window.clearTimeout(resumeTimerRef.current); resumeTimerRef.current = null; }
    const startX = e.clientX;
    const startScroll = el.scrollLeft;
    let capturou = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (!capturou && Math.abs(dx) > 5) {
        capturou = true;
        draggingRef.current = true;
        draggedRef.current = true;
        try { el.setPointerCapture(e.pointerId); } catch {}
      }
      if (!capturou) return;
      el.scrollLeft = startScroll - dx;
      posRef.current = el.scrollLeft;
      const half = el.scrollWidth / 2;
      if (half > 0) {
        if (posRef.current >= half) { posRef.current -= half; el.scrollLeft = posRef.current; }
        if (posRef.current < 0) { posRef.current += half; el.scrollLeft = posRef.current; }
      }
    };

    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      // deixa o click acontecer; limpa flag depois do ciclo de click
      window.setTimeout(() => { draggedRef.current = false; }, 0);
      retomarComAtraso();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function onScroll() {
    // sincroniza pos quando o user rola por touchpad/touch
    if (draggingRef.current) return;
    const el = scrollRef.current;
    if (!el) return;
    posRef.current = el.scrollLeft;
    const half = el.scrollWidth / 2;
    if (half > 0) {
      if (posRef.current >= half) { posRef.current -= half; el.scrollLeft = posRef.current; }
      else if (posRef.current <= 0) { posRef.current += half; el.scrollLeft = posRef.current; }
    }
  }

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <EditableText id="home.partners.label" as="p" className="text-xs font-semibold tracking-widest text-black/60">{t.home.partners.label}</EditableText>
        <EditableText id="home.partners.title" as="h2" className="mt-2 text-3xl font-extrabold text-black sm:text-4xl" tamanhos={{P:'text-2xl sm:text-3xl',M:'text-3xl sm:text-4xl',G:'text-4xl sm:text-5xl'}} classNameTamanho="text-3xl sm:text-4xl">{t.home.partners.title}</EditableText>
        <EditableText id="home.partners.subtitle" as="p" className="mt-4 text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.partners.subtitle}</EditableText>
      </div>

      <div className="relative mt-14">
        {carregando && basePartners.length === 0 ? (
          <div className="flex gap-4 overflow-hidden px-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 w-36 shrink-0 animate-pulse rounded-sm border border-black/10 bg-white/60 sm:h-24 sm:w-44" />
            ))}
          </div>
        ) : modoEdicao ? (
          <div className="flex flex-wrap items-center justify-center gap-8">
            {partners.map((partner) => (
              <div key={partner.slug} className="group relative flex h-20 w-36 shrink-0 items-center justify-center rounded-sm border border-black/10 bg-white/50 p-3">
                {partner.logo ? (
                  <ImagemComFallback
                    src={partner.logo}
                    alt={partner.name}
                    width={160}
                    height={64}
                    className="h-10 w-auto object-contain sm:h-12"
                  />
                ) : (
                  <div className="text-xs text-black/35">Sem logo</div>
                )}
                <button
                  type="button"
                  data-editor-allow="true"
                  aria-label={`Editar logo de ${partner.name}`}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); editor?.seleccionarImagemRegisto('parceiros', partner.slug, 'logo', `Parceiro › ${partner.name}`, e.currentTarget as HTMLElement, basePartners.find((bp)=>bp.slug===partner.slug)?.logo ?? partner.logo ?? null); }}
                  className="absolute inset-0 z-20 cursor-pointer rounded-sm transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                  title="Editar logo"
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="overflow-x-auto overflow-y-hidden cursor-grab active:cursor-grabbing select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              WebkitMaskImage: `linear-gradient(to right, transparent, #000 ${maskPct}, #000 calc(100% - ${maskPct}), transparent)`,
              maskImage: `linear-gradient(to right, transparent, #000 ${maskPct}, #000 calc(100% - ${maskPct}), transparent)`,
            }}
            onMouseEnter={() => { if (!draggingRef.current) pausar(); }}
            onMouseLeave={() => { if (draggingRef.current) return; retomarComAtraso(); }}
            onPointerDown={onPointerDown}
            onScroll={onScroll}
            onWheel={() => { pausar(); retomarComAtraso(); }}
            onTouchStart={() => { pausar(); }}
            onTouchEnd={() => { retomarComAtraso(); }}
          >
            <div className="flex w-max items-center gap-12 sm:gap-16">
              {loopItems.map((partner, i) => {
                const isDuplicate = i >= partners.length;
                return (
                  <a
                    key={`${partner.name}-${i}`}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-hidden={isDuplicate}
                    tabIndex={isDuplicate ? -1 : 0}
                    title={partner.name}
                    className="group relative flex shrink-0 flex-col items-center justify-center"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onClick={(e) => { if (draggedRef.current) e.preventDefault(); }}
                  >
                    {partner.logo ? (
                      <ImagemComFallback
                        src={partner.logo}
                        alt={partner.name}
                        width={160}
                        height={64}
                        className="h-10 w-auto object-contain opacity-50 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0 sm:h-12"
                        draggable={false}
                      />
                    ) : (
                      <div className="h-10 w-20 rounded bg-black/5 sm:h-12" />
                    )}
                    <span className="pointer-events-none mt-2 max-w-[140px] truncate text-[11px] font-medium text-black/0 transition-all duration-200 group-hover:text-black/55">
                      {partner.name}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
