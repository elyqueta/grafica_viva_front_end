"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mail, Phone, MapPin } from "lucide-react";
import { WHATSAPP_LINK, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_ADDRESS } from "../../lib/constants";
import { useI18n } from "../../lib/LanguageContext";
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

export default function Contact({ sectionId }: { sectionId?: string } = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-contact-reveal]", {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="relative mx-auto max-w-3xl text-center">
        <EditableText id="home.contact.label" as="p" className="text-xs font-semibold tracking-widest text-black/40">{t.home.contact.label}</EditableText>
        <EditableText id="home.contact.title" as="h2" className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl" tamanhos={{P:'text-2xl sm:text-3xl lg:text-4xl',M:'text-3xl sm:text-4xl lg:text-5xl',G:'text-4xl sm:text-5xl lg:text-6xl'}} classNameTamanho="text-3xl sm:text-4xl lg:text-5xl">{t.home.contact.title}</EditableText>
        <EditableText id="home.contact.subtitle" as="p" className="mt-4 text-base text-black/60 sm:text-lg" tamanhos={{P:'text-sm sm:text-base',M:'text-base sm:text-lg',G:'text-lg sm:text-xl'}} classNameTamanho="text-base sm:text-lg">{t.home.contact.subtitle}</EditableText>

        <div data-contact-reveal className="mt-10">
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <EditableText id="home.contact.cta" as="span" tipo="botao">{t.home.contact.cta}</EditableText>
          </a>
        </div>

        <div
          data-contact-reveal
          className="mt-16 grid grid-cols-1 gap-6 border-t border-black/10 pt-10 text-left sm:grid-cols-3"
        >
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-black/40" />
            <div>
              <p className="text-xs text-black/40">{t.home.contact.email}</p>
              <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`} target="_blank" rel="noopener noreferrer" className="hover:text-rose-700">
                <EditableText id="home.contact.emailValue" as="p" className="text-sm font-medium text-black/80 underline decoration-black/20 underline-offset-2" tamanhos={{P:'text-xs',M:'text-sm',G:'text-base'}} classNameTamanho="text-sm">
                  {CONTACT_EMAIL}
                </EditableText>
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-black/40" />
            <div>
              <p className="text-xs text-black/40">{t.home.contact.phone}</p>
              <a href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, '')}`} className="hover:text-rose-700">
                <EditableText id="home.contact.phoneValue" as="p" className="text-sm font-medium text-black/80 underline decoration-black/20 underline-offset-2" tamanhos={{P:'text-xs',M:'text-sm',G:'text-base'}} classNameTamanho="text-sm">
                  {CONTACT_PHONE}
                </EditableText>
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-black/40" />
            <div>
              <p className="text-xs text-black/40">{t.home.contact.address}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT_ADDRESS)}`} target="_blank" rel="noopener noreferrer" className="hover:text-rose-700">
                <EditableText id="home.contact.addressValue" as="p" className="text-sm font-medium text-black/80 underline decoration-black/20 underline-offset-2" tamanhos={{P:'text-xs',M:'text-sm',G:'text-base'}} classNameTamanho="text-sm">
                  {CONTACT_ADDRESS}
                </EditableText>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
