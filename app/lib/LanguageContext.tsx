'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'pt' | 'en';

type Dictionary = {
  nav: {
    home: string;
    services: string;
    about: string;
    partners: string;
    blog: string;
    contacts: string;
    menu: string;
    close: string;
    requestQuote: string;
    languageLabel: string;
  };
  footer: {
    contact: string;
    needQuote: string;
    needQuoteDesc: string;
    requestQuote: string;
    navigation: string;
    socials: string;
    home: string;
    services: string;
    about: string;
    partners: string;
    manifesto: string;
    portfolio: string;
    blog: string;
    contacts: string;
    instagram: string;
    whatsapp: string;
    email: string;
    phone: string;
    address: string;
    pillIdea: string;
    pillProject: string;
    pillPlace: string;
    copyright: string;
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  pt: {
    nav: {
      home: 'Início',
      services: 'Serviços',
      about: 'Sobre Nós',
      partners: 'Parceiros',
      blog: 'Blog',
      contacts: 'Contactos',
      menu: 'Menu',
      close: 'Fechar',
      requestQuote: 'Pedir orçamento',
      languageLabel: 'Mudar para inglês',
    },
    footer: {
      contact: '[contacto]',
      needQuote: 'Precisa de um orçamento?',
      needQuoteDesc: 'Soluções gráficas completas, do design à impressão final.',
      requestQuote: 'Pedir orçamento',
      navigation: '[navegação]',
      socials: '[redes]',
      home: 'início',
      services: 'serviços',
      about: 'sobre nós',
      partners: 'parceiros',
      manifesto: 'manifesto',
      portfolio: 'portfólio',
      blog: 'blog',
      contacts: 'contactos',
      instagram: 'instagram',
      whatsapp: 'whatsapp',
      email: 'email',
      phone: 'telefone',
      address: 'morada',
      pillIdea: 'uma ideia?',
      pillProject: 'tens um projecto?',
      pillPlace: 'o teu lugar',
      copyright: 'Todos os direitos reservados.',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      about: 'About Us',
      partners: 'Partners',
      blog: 'Blog',
      contacts: 'Contacts',
      menu: 'Menu',
      close: 'Close',
      requestQuote: 'Request a quote',
      languageLabel: 'Switch to Portuguese',
    },
    footer: {
      contact: '[contact]',
      needQuote: 'Need a quote?',
      needQuoteDesc: 'Complete graphic solutions, from design to final print.',
      requestQuote: 'Request a quote',
      navigation: '[navigation]',
      socials: '[socials]',
      home: 'home',
      services: 'services',
      about: 'about us',
      partners: 'partners',
      manifesto: 'manifesto',
      portfolio: 'portfolio',
      blog: 'blog',
      contacts: 'contacts',
      instagram: 'instagram',
      whatsapp: 'whatsapp',
      email: 'email',
      phone: 'phone',
      address: 'address',
      pillIdea: 'an idea?',
      pillProject: 'got a project?',
      pillPlace: 'your place',
      copyright: 'All rights reserved.',
    },
  },
};

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'gv-lang';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('pt');

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'pt' || stored === 'en') {
      setLocaleState(stored);
      document.documentElement.lang = stored === 'en' ? 'en' : 'pt-PT';
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next === 'en' ? 'en' : 'pt-PT';
  };

  const toggleLocale = () => {
    setLocale(locale === 'pt' ? 'en' : 'pt');
  };

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, t: dictionaries[locale] }),
    [locale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useI18n must be used within a LanguageProvider');
  }
  return context;
}
