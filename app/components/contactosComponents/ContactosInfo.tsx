'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../lib/LanguageContext';
import { WHATSAPP_LINK, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_ADDRESS, ORCAMENTO_LINK } from '../../lib/constants';
import EditableText from '../editor/EditableText';
import { useEditor } from '../editor/ContentProvider';

gsap.registerPlugin(ScrollTrigger);

export default function ContactosInfo() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-contactos-info]', {
        opacity: 0,
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [modoEmbutido]);

  return (
    <section ref={sectionRef} className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-3xl">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div data-contactos-info className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <Mail className="h-5 w-5 text-black/60" />
            <div>
              <EditableText id="pages.contacts.emailLabel" as="p" className="text-xs font-semibold text-black/60">{t.home.contact.email}</EditableText>
              <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">
                <EditableText id="home.contact.emailValue" as="span">{CONTACT_EMAIL}</EditableText>
              </a>
            </div>
          </div>

          <div data-contactos-info className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <Phone className="h-5 w-5 text-black/60" />
            <div>
              <EditableText id="pages.contacts.phoneLabel" as="p" className="text-xs font-semibold text-black/60">{t.home.contact.phone}</EditableText>
              <a href={`tel:${CONTACT_PHONE}`} className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">
                <EditableText id="home.contact.phoneValue" as="span">{CONTACT_PHONE}</EditableText>
              </a>
            </div>
          </div>

          <div data-contactos-info className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <MapPin className="h-5 w-5 text-black/60" />
            <div>
              <EditableText id="pages.contacts.addressLabel" as="p" className="text-xs font-semibold text-black/60">{t.home.contact.address}</EditableText>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT_ADDRESS)}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-black/80 underline underline-offset-4 hover:text-black">
                <EditableText id="home.contact.addressValue" as="span">{CONTACT_ADDRESS}</EditableText>
              </a>
            </div>
          </div>
        </div>

        <div data-contactos-info className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href={ORCAMENTO_LINK} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <EditableText id="pages.contacts.ctaQuote" as="span" tipo="botao">{t.pages.services.ctaQuote}</EditableText>
          </Link>

          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <EditableText id="pages.contacts.ctaWhatsapp" as="span" tipo="botao">{t.pages.services.ctaWhatsapp}</EditableText>
          </a>
        </div>
      </div>
    </section>
  );
}
