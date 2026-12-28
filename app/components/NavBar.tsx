// components/Navbar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { X, MessageCircle } from "lucide-react";

gsap.registerPlugin(Flip);

import { WHATSAPP_LINK, ORCAMENTO_LINK } from '../lib/constants';
import { useI18n } from '../lib/LanguageContext';
import { useEditor } from './editor/ContentProvider';
import EditableText from './editor/EditableText';

const isActiveLink = (linkHref: string, pathname: string) => {
  if (linkHref.startsWith('#')) return false;
  return pathname === linkHref || (linkHref !== '/' && pathname.startsWith(linkHref + '/'));
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollRef = useRef(0);
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useI18n();
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.services, href: "/servicos" },
    { label: t.nav.about, href: "/sobre" },
    { label: t.nav.partners, href: "/parceiros" },
    { label: t.nav.blog, href: "/blog" },
    { label: t.nav.contacts, href: "/contactos" },
  ];

  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const animRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    const button = buttonRef.current;
    if (!overlay || !panel || !button) return;

    // Initial mount — menu closed, no animation
    if (isFirstRender.current) {
      isFirstRender.current = false;
      gsap.set(overlay, { autoAlpha: 0 });
      gsap.set(panel, { autoAlpha: 0 });
      return;
    }

    // Kill previous animation WITHOUT reverting styles
    // (ctx.revert() was the cause of the abrupt close)
    animRef.current?.kill();

    const links = linksRef.current?.querySelectorAll("li") ?? [];
    const footer = footerRef.current;

    if (menuOpen) {
      document.body.style.overflow = "hidden";

      const btnRect = button.getBoundingClientRect();
      const finalLeft = 16;
      const finalTop = window.innerWidth >= 640 ? 80 : 64;
      const finalWidth = window.innerWidth - 32;
      const finalMaxHeight = window.innerHeight - finalTop - 16;

      // Origin: panel sits exactly on top of the button
      gsap.set(panel, {
        position: "fixed",
        top: btnRect.top,
        left: btnRect.left,
        width: btnRect.width,
        height: btnRect.height,
        borderRadius: 9999,
        padding: 0,
        margin: 0,
        overflow: "hidden",
        autoAlpha: 1,
        zIndex: 45,
      });
      gsap.set(links, { autoAlpha: 0, y: 10 });
      if (footer) gsap.set(footer, { autoAlpha: 0, y: 8 });
      gsap.set(overlay, { autoAlpha: 0 });

      const state = Flip.getState(panel);

      // Target layout
      gsap.set(panel, {
        top: finalTop,
        left: finalLeft,
        width: finalWidth,
        height: "auto",
        maxHeight: finalMaxHeight,
        borderRadius: 24,
        padding: 32,
      });
      const finalHeight = Math.min(panel.scrollHeight, finalMaxHeight);
      gsap.set(panel, { height: finalHeight });

      const tl = gsap.timeline();
      animRef.current = tl;

      tl.to(overlay, {
        autoAlpha: 1,
        duration: 0.35,
        ease: "power2.out",
      });

      // Flip morph button → panel
      const flip = Flip.from(state, {
        duration: 0.65,
        ease: "power3.out",
        absolute: true,
        scale: false,
        onComplete: () => {
          gsap.set(panel, { overflow: "auto" });
        },
      });
      tl.add(flip, 0.1);

      // Content after expansion
      tl.to(
        links,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
        },
        "-=0.15",
      );

      if (footer) {
        tl.to(
          footer,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          "-=0.25",
        );
      }
    } else {
      // ── CLOSE ──────────────────────────────────────────────
      // Never use ctx.revert() here — it snaps styles and kills
      // the close animation. Kill tweens only; animate out fully.
      const closeRect = button.getBoundingClientRect();

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = "";
          gsap.set(panel, { autoAlpha: 0 });
        },
      });
      animRef.current = tl;

      // 1. Fade content out first
      tl.to(links, {
        autoAlpha: 0,
        y: 8,
        duration: 0.25,
        stagger: 0.03,
        ease: "power2.in",
      });

      if (footer) {
        tl.to(
          footer,
          {
            autoAlpha: 0,
            y: 6,
            duration: 0.2,
            ease: "power2.in",
          },
          "<",
        );
      }

      // 2. Flip panel back to button geometry
      tl.add(() => {
        const state = Flip.getState(panel);

        gsap.set(panel, {
          top: closeRect.top,
          left: closeRect.left,
          width: closeRect.width,
          height: closeRect.height,
          borderRadius: 9999,
          padding: 0,
          maxHeight: "none",
          overflow: "hidden",
        });

        Flip.from(state, {
          duration: 0.55,
          ease: "power2.inOut",
          absolute: true,
          scale: false,
        });
      });

      // Hold timeline for the Flip duration (callback doesn't block)
      tl.to({}, { duration: 0.55 });

      // 3. Overlay fades in the second half of the shrink
      tl.to(
        overlay,
        {
          autoAlpha: 0,
          duration: 0.35,
          ease: "power2.in",
        },
        "-=0.35",
      );
    }

    // Cleanup: only kill the tween, never revert styles mid-animation
    return () => {
      animRef.current?.kill();
    };
  }, [menuOpen]);

  // Restore body scroll if component unmounts while open
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches && menuOpen) {
        setMenuOpen(false);
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [menuOpen]);

  useEffect(() => {
    setNavHidden(false);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    let touchY = 0;

    const show = () => setNavHidden(false);
    const hide = () => setNavHidden(true);

    const onScroll = () => {
      const y = window.scrollY;
      if (menuOpen || y < 60) {
        show();
        lastY = y;
        return;
      }
      const delta = y - lastY;
      if (delta > 0) hide();
      if (delta < 0) show();
      lastY = y;
    };

    const onWheel = (e: WheelEvent) => {
      if (menuOpen || window.scrollY < 60) return show();
      if (e.deltaY > 0) hide();
      if (e.deltaY < 0) show();
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchY;
      const delta = touchY - y;
      if (menuOpen || window.scrollY < 60) {
        show();
        touchY = y;
        return;
      }
      if (delta > 0) hide();
      if (delta < 0) show();
      touchY = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-transform duration-300 lg:p-5 ${navHidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <nav className="relative overflow-hidden lg:bg-white/15 lg:backdrop-blur-xl lg:backdrop-saturate-150 lg:border lg:border-white/30 lg:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_32px_rgba(0,0,0,0.12)] mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4 lg:px-5 lg:py-1 lg:rounded-full">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden rounded-full bg-gradient-to-b from-white/25 to-transparent lg:block"
          />
          <Link
            href="/"
            id="nav-logo-target"
            className="relative z-10 hidden shrink-0 lg:block"
            onClick={(e) => {
              if (modoEdicao) {
                e.preventDefault();
                editor?.seleccionar('site.logo', 'imagem', e.currentTarget as HTMLElement);
              }
            }}
          >
            <img src={(editor?.obterImagem('site.logo')?.url as string) || '/logo.webp'} alt="Gráfica Viva" width={120} height={80} className="h-20 w-auto" />
          </Link>

          <button
            ref={buttonRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="relative z-[60] flex cursor-pointer items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-black lg:hidden"
          >
            {menuOpen ? (
              <>
                <X className="h-4 w-4" />
                {t.nav.close}
              </>
            ) : (
              <>
                <span className="font-mono text-xs tracking-widest">[ ]</span>
                {t.nav.menu}
              </>
            )}
          </button>

          <ul className="relative z-10 hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const isActive = isActiveLink(link.href, pathname);
              return (
                <li key={link.href} className="relative">
                  <Link
                    href={link.href}
                    className={`text-regular font-medium tracking-wide transition-colors hover:text-black ${
                      isActive ? "text-[#000]" : "text-black/60"
                    }`}
                  >
                    {link.label.toUpperCase()}
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 h-[2px] w-full bg-rose-600" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative z-10 hidden shrink-0 items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.nav.languageLabel}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/10"
            >
              <span className="h-2 w-2 rounded-full bg-rose-600" />
              {locale === 'pt' ? 'EN' : 'PT'}
            </button>

            <Link
              href={ORCAMENTO_LINK}
              onClick={(e) => { if (modoEdicao) e.preventDefault(); }}
              className="flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <EditableText id="nav.requestQuote" as="span" tipo="botao">{t.nav.requestQuote}</EditableText>
            </Link>
          </div>
        </nav>
      </header>

      {/* Dim overlay */}
      <div
        ref={overlayRef}
        className="invisible fixed inset-0 z-40 bg-black/20 lg:hidden"
        onClick={() => setMenuOpen(false)}
      />

      {/* Panel — Flip morphs from the menu button */}
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="invisible fixed z-[45] flex flex-col justify-between overflow-hidden bg-amber-50 opacity-0 lg:hidden"
      >
        <ul ref={linksRef} className="flex flex-col gap-5">
          {navLinks.map((link) => {
            const isActive = isActiveLink(link.href, pathname);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`text-2xl text-black font-semibold transition-colors hover:text-black/70 ${
                    isActive ? "text-black/80" : "text-black/35"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div ref={footerRef} className="mt-10 flex flex-col gap-4">
          <Link
            href={ORCAMENTO_LINK}
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {t.nav.requestQuote}
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.nav.languageLabel}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-black/5 px-5 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
          >
            <span className="h-2 w-2 rounded-full bg-rose-600" />
            {locale === 'pt' ? 'English (EN)' : 'Português (PT)'}
          </button>

          <div className="flex items-center justify-between">
            <img src="/logo.webp" alt="Gráfica Viva" width={60} height={40} className="h-10 w-auto" />
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-black/70 transition-colors hover:text-black/45"
            >
              WhatsApp
              <MessageCircle className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}