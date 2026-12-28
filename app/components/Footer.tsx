"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticPillField, {
  MagneticPillConfig,
} from "./homeComponents/MagneticPillField";
import { Mail, Phone, MapPin } from "lucide-react";
import {
  WHATSAPP_LINK,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_ADDRESS,
  CONTACT_MAPS_URL,
  ORCAMENTO_LINK,
} from "../lib/constants";
import { useI18n } from "../lib/LanguageContext";
import EditableText from './editor/EditableText';
import { useEditor } from './editor/ContentProvider';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const pillsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const { t, locale } = useI18n();
  const editor = useEditor();

  const linkColumns = [
    {
      heading: t.footer.navigation,
      items: [
        { label: t.footer.home, href: "/", external: false },
        { label: t.footer.services, href: "/servicos", external: false },
        { label: t.footer.about, href: "/sobre", external: false },
        { label: t.footer.partners, href: "/parceiros", external: false },
        { label: t.footer.manifesto, href: "/manifesto", external: false },
        { label: t.footer.portfolio, href: "/portfolio", external: false },
        { label: t.footer.blog, href: "/blog", external: false },
        { label: t.footer.contacts, href: "/contactos", external: false },
      ],
    },
    {
      heading: t.footer.socials,
      items: [
        { label: t.footer.instagram, href: "https://instagram.com", external: true },
        { label: t.footer.whatsapp, href: WHATSAPP_LINK, external: true },
      ],
    },
  ];

  const contactInfo = [
    { Icon: Mail, label: t.footer.email, value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    { Icon: Phone, label: t.footer.phone, value: CONTACT_PHONE, href: `tel:${CONTACT_PHONE.replace(/\s/g, '')}` },
    { Icon: MapPin, label: t.footer.address, value: CONTACT_ADDRESS, href: CONTACT_MAPS_URL },
  ];

  const footerPills: MagneticPillConfig[] = [
    {
      id: "uma-ideia",
      label: t.footer.pillIdea,
      color: "bg-violet-500",
      style: { top: "4%", right: "28%" },
    },
    {
      id: "tens-um-projecto",
      label: t.footer.pillProject,
      color: "bg-sky-500",
      style: { top: "16%", right: "8%" },
    },
    {
      id: "o-teu-lugar",
      label: t.footer.pillPlace,
      color: "bg-rose-500",
      style: { top: "30%", right: "18%" },
    },
  ];

  useEffect(() => {
    if (!footerRef.current) return;

    const ctx = gsap.context(() => {
      const spacer = document.getElementById("page-footer-spacer");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: spacer ?? footerRef.current,
          start: "top 90%",
        },
      });

      tl.from("[data-footer-label]", {
        opacity: 0,
        y: 16,
        duration: 0.5,
        ease: "power2.out",
      })
        .from(
          "[data-footer-heading]",
          { opacity: 0, y: 20, duration: 0.6, ease: "power2.out" },
          "-=0.25",
        )
        .from(
          "[data-footer-wordmark]",
          { opacity: 0, scale: 0.9, duration: 0.8, ease: "power3.out" },
          "-=0.3",
        )
        .from(
          "[data-footer-column]",
          {
            opacity: 0,
            y: 16,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out",
          },
          "-=0.5",
        )
        .from(
          "[data-footer-divider]",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.6,
            ease: "power2.inOut",
          },
          "-=0.2",
        )
        .from(
          "[data-footer-copyright]",
          { opacity: 0, y: 10, duration: 0.4, ease: "power2.out" },
          "-=0.2",
        );

      gsap
        .timeline({
          scrollTrigger: {
            trigger: spacer ?? footerRef.current,
            start: "top 80%",
          },
        })
        .from(pillsRef.current, {
          opacity: 0,
          x: 220,
          rotate: () => gsap.utils.random(-12, 12),
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 pb-6 pt-10 lg:pb-10 lg:pt-24 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 lg:block">
        <MagneticPillField pills={footerPills} wrapperRefs={pillsRef} />
      </div>

        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div className="max-w-xs">
              <EditableText id="footer.contact" as="p" data-footer-label={undefined} className="text-[10px] font-semibold tracking-widest text-black/60" tamanhos={{P:'text-[9px]',M:'text-[10px]',G:'text-xs'}} classNameTamanho="text-[10px]">
                {t.footer.contact}
              </EditableText>
              <EditableText id="footer.needQuote" as="h2" className="mt-2 text-xl font-extrabold text-black sm:text-2xl lg:text-4xl" tamanhos={{P:'text-lg sm:text-xl lg:text-3xl',M:'text-xl sm:text-2xl lg:text-4xl',G:'text-2xl sm:text-3xl lg:text-5xl'}} classNameTamanho="text-xl sm:text-2xl lg:text-4xl">
                {t.footer.needQuote}
              </EditableText>
              <EditableText id="footer.needQuoteDesc" as="p" className="mt-2 text-xs text-black/60 sm:text-sm" tamanhos={{P:'text-[11px] sm:text-xs',M:'text-xs sm:text-sm',G:'text-sm sm:text-base'}} classNameTamanho="text-xs sm:text-sm">
                {t.footer.needQuoteDesc}
              </EditableText>
              <Link
                data-footer-heading
                 href={ORCAMENTO_LINK}
                 onClick={(e) => { if (editor?.modoEdicao) e.preventDefault(); }}
                 className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <EditableText id="footer.requestQuote" as="span" tipo="botao">{t.footer.requestQuote}</EditableText>
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 sm:gap-8 lg:gap-16">
            {linkColumns.map((column) => {
              const headingId = column.heading === t.footer.navigation ? 'footer.navigation' : column.heading === t.footer.socials ? 'footer.socials' : undefined;
              return (
              <div key={column.heading} data-footer-column>
                {headingId ? (
                  <EditableText id={headingId} as="p" className="text-xs font-semibold tracking-widest text-black/60" tamanhos={{P:'text-[11px]',M:'text-xs',G:'text-sm'}} classNameTamanho="text-xs">{column.heading}</EditableText>
                ) : (
                  <p className="text-xs font-semibold tracking-widest text-black/60">{column.heading}</p>
                )}
                <ul className="mt-2 space-y-1.5">
                  {column.items.map((item) => (
                    <li key={item.label}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-black/70 transition-colors hover:text-black cursor-pointer"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="text-sm font-medium text-black/70 transition-colors hover:text-black cursor-pointer"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}

            <div data-footer-column>
              <EditableText id="footer.contacts" as="p" className="text-xs font-semibold tracking-widest text-black/60" tamanhos={{P:'text-[11px]',M:'text-xs',G:'text-sm'}} classNameTamanho="text-xs">
                {t.footer.contacts}
              </EditableText>
              <ul className="mt-2 space-y-2">
                {contactInfo.map(({ Icon, label, value, href }) => {
                  const id = label === t.footer.email ? 'footer.emailValue' : label === t.footer.phone ? 'footer.phoneValue' : label === t.footer.address ? 'footer.addressValue' : undefined;
                  return (
                  <li key={label} className="flex items-start gap-2">
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black/60" />
                    <a
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={(e) => { if (editor?.modoEdicao) e.preventDefault(); }}
                      className="text-sm cursor-pointer font-medium text-black/70 transition-colors hover:text-black"
                    >
                      {id ? <EditableText id={id} as="span" tamanhos={{ P: 'text-xs', M: 'text-sm', G: 'text-base' }} classNameTamanho="text-sm">{value}</EditableText> : value}
                    </a>
                  </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div
          data-footer-wordmark
          className="mt-4 border-y border-black/10 py-4 sm:mt-6 sm:py-6 lg:mt-8 lg:py-8"
        >
          <EditableText id="footer.wordmark" as="p" className="text-2xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-8xl" tamanhos={{P:'text-xl sm:text-3xl lg:text-6xl',M:'text-2xl sm:text-4xl lg:text-8xl',G:'text-3xl sm:text-5xl lg:text-9xl'}} classNameTamanho="text-2xl sm:text-4xl lg:text-8xl">
            [gráfica viva]
          </EditableText>
        </div>

        <div data-footer-divider className="h-px w-full bg-black/10" />

        <EditableText id="footer.copyright" as="p" className="mt-3 text-xs text-black/50 sm:mt-4 sm:text-sm lg:mt-6" tamanhos={{P:'text-[11px] sm:text-xs',M:'text-xs sm:text-sm lg:text-base',G:'text-sm sm:text-base lg:text-lg'}} classNameTamanho="text-xs sm:text-sm lg:mt-6">
          {locale === 'en' ? 'Designed and built by Gráfica Viva © 2026' : 'Desenhado e construído pela Gráfica Viva © 2026'}
        </EditableText>
      </div>
    </footer>
  );
}
