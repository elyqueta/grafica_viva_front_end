"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME, SITE_URL } from "../../lib/constants";
import { AvisoConteudoToast } from "../AvisoConteudoToast";
import ModalNotificacoesSite from "../ModalNotificacoesSite";

gsap.registerPlugin(ScrollTrigger);

type PageShellProps = {
  children: ReactNode;
  footer: ReactNode;
};

const [rua, localidade, pais] = CONTACT_ADDRESS.split(',').map((p) => p.trim());
const LOCAL_BUSINESS_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: SITE_NAME,
  url: SITE_URL,
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE,
  address: {
    '@type': 'PostalAddress',
    streetAddress: rua ?? CONTACT_ADDRESS,
    addressLocality: localidade ?? 'Luanda',
    addressCountry: pais ?? 'Angola',
  },
});

export default function PageShell({ children, footer }: PageShellProps) {
  const footerRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let timer: number | undefined;
    const reveal = () => {
      root.classList.add("is-scrolling");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.remove("is-scrolling"), 900);
    };

    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("wheel", reveal, { passive: true });
    window.addEventListener("touchmove", reveal, { passive: true });
    return () => {
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("wheel", reveal);
      window.removeEventListener("touchmove", reveal);
      window.clearTimeout(timer);
      root.classList.remove("is-scrolling");
    };
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const update = () => {
      setFooterHeight(el.offsetHeight);
      // O espaçador só fica com a altura correta depois deste re-render.
      // Os ScrollTriggers de outros componentes (ex. Footer) que usam o
      // espaçador como trigger precisam de recalcular as posições depois
      // de a altura mudar — um resize da janela não é suficiente porque
      // esta mudança vem de React, não do browser.
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    const scrollToTarget = () => {
      const hash = window.location.hash;
      if (hash) {
        const element = document.querySelector(hash);
        if (element instanceof HTMLElement) {
          requestAnimationFrame(() => {
            lenis.scrollTo(element, { offset: 0, immediate: true });
            ScrollTrigger.refresh();
          });
        }
      } else {
        requestAnimationFrame(() => {
          lenis.scrollTo(0, { immediate: true });
          ScrollTrigger.refresh();
        });
      }
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(scrollToTarget);
    });
  }, [pathname]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LOCAL_BUSINESS_JSON_LD }} />
      <div className="relative z-10 pointer-events-none">
        <div className="pointer-events-auto overflow-x-clip rounded-b-3xl bg-amber-50 shadow-sm">{children}</div>
        <div
          id="page-footer-spacer"
          style={{ height: footerHeight }}
          aria-hidden="true"
          className="pointer-events-none"
        />
      </div>

      <div ref={footerRef} className="fixed inset-x-0 bottom-0 z-0">
        {footer}
      </div>
      <Suspense fallback={null}>
        <AvisoConteudoToast />
      <ModalNotificacoesSite />
      </Suspense>
    </>
  );
}
