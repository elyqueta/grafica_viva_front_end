'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { EstadoCms } from '../components/EstadoConteudo';

export type Locale = 'pt' | 'en';

type TextoApi = { chave: string; texto?: string | null; textoEn?: string | null };
type Overrides = Record<string, { pt: string; en: string }>;

/** Aplica valores editados no painel sobre o dicionário estático, sem perder chaves inexistentes. */
function aplicarOverrides<T>(base: T, overrides: Overrides, locale: Locale): T {
  const copia = JSON.parse(JSON.stringify(base)) as Record<string, unknown>;
  for (const [chave, valor] of Object.entries(overrides)) {
    const texto = valor[locale];
    if (!texto) continue;
    const partes = chave.split('.');
    let alvo: Record<string, unknown> = copia;
    for (let i = 0; i < partes.length - 1; i++) {
      const proximo = alvo[partes[i]];
      if (!proximo || typeof proximo !== 'object') { alvo = {}; break; }
      alvo = proximo as Record<string, unknown>;
    }
    if (alvo && typeof alvo === 'object' && typeof alvo[partes[partes.length - 1]] === 'string') {
      alvo[partes[partes.length - 1]] = texto;
    }
  }
  return copia as T;
}

export type Dictionary = {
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
  home: {
    hero: {
      title: string;
      subtitle: string;
      ctaQuote: string;
      ctaQuoteMobile: string;
      ctaServices: string;
      ctaServicesMobile: string;
    };
    needs: {
      label: string;
      title: string;
      subtitle: string;
    };
    about: {
      label: string;
      brand: string;
      title: string;
      description: string;
      cta: string;
      imageAlt: string;
    };
    projects: {
      label: string;
      title: string;
      subtitle: string;
      cta: string;
    };
    how: {
      label: string;
      title: string;
      subtitle: string;
      steps: { title: string; description: string }[];
    };
    why: {
      label: string;
      title: string;
      reasons: { title: string; description: string }[];
    };
    partners: {
      label: string;
      title: string;
      subtitle: string;
    };
    blog: {
      label: string;
      title: string;
      cta: string;
    };
    finalCta: {
      label: string;
      title: string;
      subtitle: string;
      ctaQuote: string;
      ctaWhatsapp: string;
    };
    contact: {
      label: string;
      title: string;
      subtitle: string;
      cta: string;
      email: string;
      phone: string;
      address: string;
    };
  };
  pages: {
    services: {
      heroLabel: string;
      heroTitle: string;
      heroSubtitle: string;
      heroImageAlt: string;
      ctaQuote: string;
      ctaWhatsapp: string;
      gridLabel: string;
      processTitle: string;
      processSteps: { title: string; description: string }[];
      whyLabel: string;
      whyReasons: string[];
      guideTitle: string;
      guideSubtitle: string;
      finalCtaTitle: string;
      finalCtaSubtitle: string;
    };
    partners: {
      heroLabel: string;
      heroTitle: string;
      heroSubtitle: string;
      heroImageAlt: string;
    };
    partnerDetail: {
      about: string;
      contacts: string;
      info: string;
      email: string;
      phone: string;
      website: string;
    };
    contacts: {
      heroTitle: string;
      heroSubtitle: string;
    };
    portfolio: {
      label: string;
      title: string;
      subtitle: string;
      manifestoLabel: string;
      manifestoTitle: string;
      manifestoSubtitle: string;
      manifestoCta: string;
    };
    blog: {
      label: string;
      title: string;
      subtitle: string;
      all: string;
    };
    quote: {
      label: string;
      title: string;
      subtitle: string;
    };
    about: {
      statementTitle: string;
      statementTitle2: string;
      statementSubtitle1: string;
      statementSubtitle2: string;
      statementImage1Alt: string;
      statementImage2Alt: string;
      statementImage3Alt: string;
      bioLabel: string;
      bioP1: string;
      bioP2: string;
      bioWhatLabel: string;
      bioP3: string;
      bioP4: string;
      bioImage1Alt: string;
      bioImage2Alt: string;
      bioServices: { title: string; category: string }[];
      bioCta: string;
      valuesLabel: string;
      valuesIntro: string;
      values: { title: string; description: string }[];
      valuesCta: string;
      toolsLabel: string;
      tools: string[];
      nowLabel: string;
      facts: string[];
      discoverLabel: string;
      discoverTitle: string;
      discoverSubtitle: string;
      discoverShapes: { label: string; revealText: string }[];
      discoverReset: string;
    };
  };
};

export const dictionaries: Record<Locale, Dictionary> = {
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
      copyright: 'Desenhado e construído pela Gráfica Viva © 2026',
    },
    home: {
      hero: {
        title: 'A sua ideia merece ser vista.',
        subtitle: 'Transformamos ideias em soluções gráficas que dão força à sua marca, do design à impressão final.',
        ctaQuote: 'Pedir orçamento',
        ctaQuoteMobile: 'Orçamento',
        ctaServices: 'Ver serviços',
        ctaServicesMobile: 'Serviço',
      },
      needs: {
        label: '[o que precisa?]',
        title: 'O que precisa para a sua marca?',
        subtitle: 'Encontre a solução certa para comunicar, promover e valorizar o seu negócio.',
      },
      about: {
        label: '[sobre nós]',
        brand: '[gráfica viva]',
        title: 'Mais do que uma gráfica. Somos parceiros das suas ideias.',
        description: 'Acompanhamos cada projecto do primeiro rascunho à entrega final, com atenção ao detalhe e compromisso com a qualidade.',
        cta: 'Conhecer a Gráfica Viva',
        imageAlt: 'Processo de impressão na Gráfica Viva',
      },
      projects: {
        label: '[projectos]',
        title: 'Trabalho que fala por si.',
        subtitle: 'Alguns projectos que mostram como transformamos ideias em peças com impacto.',
        cta: 'Pedir orçamento',
      },
      how: {
        label: '[como funciona]',
        title: 'Da ideia ao resultado.',
        subtitle: 'Um processo simples, transparente e pensado para transformar a sua ideia numa solução concreta.',
        steps: [
          { title: 'Conte-nos a sua ideia', description: 'Explique-nos o que precisa e qual é o objetivo do seu projecto.' },
          { title: 'Criamos a solução', description: 'A nossa equipa trabalha consigo para encontrar a melhor solução gráfica.' },
          { title: 'Aprove o projecto', description: 'Analisamos consigo todos os detalhes antes de avançar para a produção.' },
          { title: 'Damos vida à ideia', description: 'Produzimos o resultado final com atenção à qualidade e aos detalhes.' },
        ],
      },
      why: {
        label: '[porquê a gráfica viva]',
        title: 'Mais do que imprimir. Criamos impacto.',
        reasons: [
          { title: 'Qualidade', description: 'Atenção ao detalhe em cada projecto.' },
          { title: 'Criatividade', description: 'Soluções pensadas para valorizar a sua marca.' },
          { title: 'Acompanhamento', description: 'Estamos consigo desde a ideia até ao resultado final.' },
          { title: 'Soluções personalizadas', description: 'Cada projecto é tratado de acordo com as suas necessidades.' },
          { title: 'Compromisso', description: 'Trabalhamos para entregar resultados consistentes e profissionais.' },
        ],
      },
      partners: {
        label: '[parceiros]',
        title: 'Marcas que confiam na Gráfica Viva.',
        subtitle: 'Temos orgulho em contribuir para projectos de empresas e marcas que procuram qualidade, criatividade e profissionalismo.',
      },
      blog: {
        label: '[blog]',
        title: 'Do que estamos a falar',
        cta: 'Ver todos os artigos',
      },
      finalCta: {
        label: '[vamos falar]',
        title: 'Tem uma ideia? Vamos dar-lhe vida.',
        subtitle: 'Fale connosco e descubra como podemos transformar a sua ideia numa solução gráfica profissional.',
        ctaQuote: 'Pedir orçamento',
        ctaWhatsapp: 'Falar pelo WhatsApp',
      },
      contact: {
        label: '[contactos]',
        title: 'Vamos construir algo com significado.',
        subtitle: 'A nossa porta está aberta. Se tens uma ideia ou um projecto para imprimir, fala connosco.',
        cta: 'Fala connosco',
        email: 'Email',
        phone: 'Telefone',
        address: 'Morada',
      },
    },
    pages: {
      services: {
        heroLabel: '[serviços]',
        heroTitle: 'Soluções para dar forma às suas ideias.',
        heroSubtitle: 'Da identidade da sua marca à produção dos materiais que precisa, criamos soluções pensadas para comunicar, promover e valorizar o seu negócio.',
        heroImageAlt: 'Serviços de impressão e gráfica',
        ctaQuote: 'Pedir orçamento',
        ctaWhatsapp: 'Falar pelo WhatsApp',
        gridLabel: '[o que fazemos]',
        processTitle: 'Um processo simples. Um resultado pensado consigo.',
        processSteps: [
          { title: 'Conte-nos o que precisa', description: 'Explique-nos a sua ideia, necessidade ou objectivo.' },
          { title: 'Definimos a solução', description: 'Ajudamos a escolher o serviço e os materiais mais adequados.' },
          { title: 'Preparamos o projecto', description: 'Tratamos dos detalhes necessários antes da produção.' },
          { title: 'Produzimos', description: 'Damos forma à solução final com atenção aos detalhes.' },
        ],
        whyLabel: '[porque escolher a gráfica viva]',
        whyReasons: [
          'criatividade com estratégia',
          'design profissional e moderno',
          'produção com qualidade garantida',
          'cumprimento de prazos',
          'soluções completas num só lugar',
        ],
        guideTitle: 'Não sabe por onde começar?',
        guideSubtitle: 'Conte-nos o que precisa e ajudamos a encontrar a solução mais adequada para o seu projecto.',
        finalCtaTitle: 'Já sabe do que precisa?',
        finalCtaSubtitle: 'Fale connosco e peça um orçamento para o seu próximo projecto.',
      },
      partners: {
        heroLabel: '[parceiros]',
        heroTitle: 'Marcas que confiam na Gráfica Viva',
        heroSubtitle: 'Conheça os nossos parceiros e saiba como colaboramos.',
        heroImageAlt: 'Parceiros',
      },
      partnerDetail: {
        about: 'Sobre',
        contacts: '[contactos]',
        info: 'Informações e contactos',
        email: 'Email',
        phone: 'Telefone',
        website: 'Website',
      },
      contacts: {
        heroTitle: 'Fala connosco',
        heroSubtitle: 'A nossa porta está aberta. Se tens uma ideia ou um projecto para imprimir, fala connosco.',
      },
      portfolio: {
        label: '[portfólio]',
        title: 'Os nossos trabalhos',
        subtitle: 'Uma selecção de projectos reais em impressão, branding e digital.',
        manifestoLabel: '[manifesto]',
        manifestoTitle: 'O que acreditamos',
        manifestoSubtitle: 'Antes de qualquer impressão, há uma forma de pensar. O manifesto explica por que fazemos as coisas como fazemos.',
        manifestoCta: 'Ler manifesto',
      },
      blog: {
        label: '[blog]',
        title: 'Artigos sobre impressão, branding e digital',
        subtitle: 'Partilhamos o que aprendemos no dia a dia: papel, embalagem, sinalética, identidade e produção gráfica.',
        all: 'Todos',
      },
      quote: {
        label: '[orçamento]',
        title: 'Pedir orçamento',
        subtitle: 'Conte-nos o que precisa e devolvemos uma proposta simples e clara.',
      },
      about: {
        statementTitle: 'Confiamos no olho,',
        statementTitle2: 'não no acaso.',
        statementSubtitle1: 'Reparamos no que a maioria ignora.',
        statementSubtitle2: 'E nunca apressamos o processo.',
        statementImage1Alt: 'Processo de impressão na Gráfica Viva',
        statementImage2Alt: 'Embalagens produzidas pela Gráfica Viva',
        statementImage3Alt: 'Materiais gráficos da Gráfica Viva',
        bioLabel: '[a nossa história]',
        bioP1: 'Começámos como uma pequena tipografia de bairro, com uma máquina antiga e a vontade de fazer bem feito. Hoje somos uma equipa que desenha, imprime e acompanha cada projecto do primeiro rascunho à entrega final.',
        bioP2: 'Não crescemos a acrescentar clientes ao acaso. Crescemos a dizer que não a trabalho apressado.',
        bioWhatLabel: '[o que fazemos]',
        bioP3: 'Desenhamos a identidade visual e imprimimos o resultado final. Não separamos as duas fases. Quem cria também acompanha a produção.',
        bioP4: 'Trabalhamos grandes e pequenos formatos, embalagens, sinalética e tudo o que precise de sair do ecrã para o papel.',
        bioImage1Alt: 'Sinalética produzida pela Gráfica Viva',
        bioImage2Alt: 'Personalização e brindes da Gráfica Viva',
        bioServices: [
          { title: 'Grande e pequeno formato', category: 'Impressão digital' },
          { title: 'Identidade visual e materiais', category: 'Design gráfico' },
          { title: 'Soluções personalizadas', category: 'Embalagens' },
          { title: 'Interior e exterior', category: 'Sinalética' },
        ],
        bioCta: 'Ver serviços',
        valuesLabel: '[como pensamos]',
        valuesIntro: 'Um trabalho bem feito não nasce da pressa, nasce de decisões. Deixamos cair o que não é preciso e guardamos só o que tem significado.',
        values: [
          { title: 'Simplicidade', description: 'A beleza não vem de acrescentar, vem de tirar. Deixamos ficar só o que é preciso.' },
          { title: 'Rigor', description: 'Cada cor, cada corte, cada milímetro é verificado antes de sair da gráfica.' },
          { title: 'Cuidado', description: 'Tratamos cada encomenda como se fosse a única do dia.' },
        ],
        valuesCta: 'Ver como trabalhamos',
        toolsLabel: '[com que trabalhamos]',
        tools: ['Impressão offset','Design vetorial','Gestão de cor','Corte e vinco','Acabamentos','Tratamento de imagem','Embalagem','Papel reciclado','Medição rigorosa','Ilustração','Artes finais','Entrega e logística'],
        nowLabel: '[agora]',
        facts: ['Sediados em Luanda','A imprimir todos os dias','Sempre a testar papel novo','Atentos a cada detalhe','De portas abertas a novos projectos'],
        discoverLabel: '[descubra]',
        discoverTitle: 'Descubra um pouco da Gráfica Viva',
        discoverSubtitle: 'Desenhe por cima da forma pontilhada para revelar.',
        discoverShapes: [
          { label: 'Desenha uma tesoura', revealText: 'Cortamos com precisão, nunca ao acaso.' },
          { label: 'Desenha um pincel', revealText: 'Desenhamos cada identidade à mão, antes de ir para a máquina.' },
          { label: 'Desenha um carimbo', revealText: 'Só sai da gráfica o que passa no nosso controlo de qualidade.' },
        ],
        discoverReset: 'Tentar outra vez',
      },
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
      copyright: 'Designed and built by Gráfica Viva © 2026',
    },
    home: {
      hero: {
        title: 'Your idea deserves to be seen.',
        subtitle: 'We turn ideas into graphic solutions that strengthen your brand, from design to final print.',
        ctaQuote: 'Request a quote',
        ctaQuoteMobile: 'Quote',
        ctaServices: 'View services',
        ctaServicesMobile: 'Services',
      },
      needs: {
        label: '[what do you need?]',
        title: 'What does your brand need?',
        subtitle: 'Find the right solution to communicate, promote and add value to your business.',
      },
      about: {
        label: '[about us]',
        brand: '[gráfica viva]',
        title: 'More than a print shop. We are partners for your ideas.',
        description: 'We follow every project from the first draft to final delivery, with attention to detail and a commitment to quality.',
        cta: 'Get to know Gráfica Viva',
        imageAlt: 'Printing process at Gráfica Viva',
      },
      projects: {
        label: '[projects]',
        title: 'Work that speaks for itself.',
        subtitle: 'A selection of projects that show how we turn ideas into pieces with impact.',
        cta: 'Request a quote',
      },
      how: {
        label: '[how it works]',
        title: 'From idea to result.',
        subtitle: 'A simple, transparent process designed to turn your idea into a concrete solution.',
        steps: [
          { title: 'Tell us your idea', description: 'Explain what you need and what the goal of your project is.' },
          { title: 'We create the solution', description: 'Our team works with you to find the best graphic solution.' },
          { title: 'Approve the project', description: 'We review every detail with you before moving into production.' },
          { title: 'We bring the idea to life', description: 'We produce the final result with care for quality and detail.' },
        ],
      },
      why: {
        label: '[why gráfica viva]',
        title: 'More than printing. We create impact.',
        reasons: [
          { title: 'Quality', description: 'Attention to detail in every project.' },
          { title: 'Creativity', description: 'Solutions designed to add value to your brand.' },
          { title: 'Support', description: 'We are with you from the idea to the final result.' },
          { title: 'Tailored solutions', description: 'Every project is handled according to your needs.' },
          { title: 'Commitment', description: 'We work to deliver consistent, professional results.' },
        ],
      },
      partners: {
        label: '[partners]',
        title: 'Brands that trust Gráfica Viva.',
        subtitle: 'We are proud to contribute to projects from companies and brands that value quality, creativity and professionalism.',
      },
      blog: {
        label: '[blog]',
        title: 'What we are talking about',
        cta: 'See all articles',
      },
      finalCta: {
        label: "[let's talk]",
        title: 'Got an idea? Let us bring it to life.',
        subtitle: 'Talk to us and discover how we can turn your idea into a professional graphic solution.',
        ctaQuote: 'Request a quote',
        ctaWhatsapp: 'Chat on WhatsApp',
      },
      contact: {
        label: '[contacts]',
        title: 'Let us build something meaningful.',
        subtitle: 'Our door is open. If you have an idea or a project to print, talk to us.',
        cta: 'Talk to us',
        email: 'Email',
        phone: 'Phone',
        address: 'Address',
      },
    },
    pages: {
      services: {
        heroLabel: '[services]',
        heroTitle: 'Solutions to bring your ideas to life.',
        heroSubtitle: 'From your brand identity to the production of the materials you need, we create solutions designed to communicate, promote and add value to your business.',
        heroImageAlt: 'Printing and graphic services',
        ctaQuote: 'Request a quote',
        ctaWhatsapp: 'Chat on WhatsApp',
        gridLabel: '[what we do]',
        processTitle: 'A simple process. A result shaped with you.',
        processSteps: [
          { title: 'Tell us what you need', description: 'Explain your idea, need or goal to us.' },
          { title: 'We define the solution', description: 'We help you choose the most suitable service and materials.' },
          { title: 'We prepare the project', description: 'We take care of the details needed before production.' },
          { title: 'We produce', description: 'We bring the final solution to life with attention to detail.' },
        ],
        whyLabel: '[why choose gráfica viva]',
        whyReasons: [
          'creativity with strategy',
          'professional and modern design',
          'quality guaranteed production',
          'on-time delivery',
          'complete solutions in one place',
        ],
        guideTitle: 'Not sure where to start?',
        guideSubtitle: 'Tell us what you need and we will help you find the right solution for your project.',
        finalCtaTitle: 'Already know what you need?',
        finalCtaSubtitle: 'Talk to us and request a quote for your next project.',
      },
      partners: {
        heroLabel: '[partners]',
        heroTitle: 'Brands that trust Gráfica Viva',
        heroSubtitle: 'Meet our partners and learn how we collaborate.',
        heroImageAlt: 'Partners',
      },
      partnerDetail: {
        about: 'About',
        contacts: '[contacts]',
        info: 'Information and contacts',
        email: 'Email',
        phone: 'Phone',
        website: 'Website',
      },
      contacts: {
        heroTitle: 'Talk to us',
        heroSubtitle: 'Our door is open. If you have an idea or a project to print, talk to us.',
      },
      portfolio: {
        label: '[portfolio]',
        title: 'Our work',
        subtitle: 'A selection of real projects in print, branding and digital.',
        manifestoLabel: '[manifesto]',
        manifestoTitle: 'What we believe',
        manifestoSubtitle: 'Before any print, there is a way of thinking. The manifesto explains why we do things the way we do.',
        manifestoCta: 'Read manifesto',
      },
      blog: {
        label: '[blog]',
        title: 'Articles about print, branding and digital',
        subtitle: 'We share what we learn day to day: paper, packaging, signage, identity and graphic production.',
        all: 'All',
      },
      quote: {
        label: '[quote]',
        title: 'Request a quote',
        subtitle: 'Tell us what you need and we will send back a simple, clear proposal.',
      },
      about: {
        statementTitle: 'We trust the eye,',
        statementTitle2: 'not chance.',
        statementSubtitle1: 'We notice what most people ignore.',
        statementSubtitle2: 'And we never rush the process.',
        statementImage1Alt: 'Printing process at Gráfica Viva',
        statementImage2Alt: 'Packaging produced by Gráfica Viva',
        statementImage3Alt: 'Graphic materials by Gráfica Viva',
        bioLabel: '[our story]',
        bioP1: 'We started as a small neighborhood print shop, with an old machine and the will to do things right. Today we are a team that designs, prints and follows every project from the first draft to final delivery.',
        bioP2: 'We did not grow by adding clients at random. We grew by saying no to rushed work.',
        bioWhatLabel: '[what we do]',
        bioP3: 'We design the visual identity and print the final result. We do not separate the two phases. Whoever creates also follows production.',
        bioP4: 'We work on large and small formats, packaging, signage and everything that needs to move from screen to paper.',
        bioImage1Alt: 'Signage produced by Gráfica Viva',
        bioImage2Alt: 'Personalisation and gifts by Gráfica Viva',
        bioServices: [
          { title: 'Large and small format', category: 'Digital printing' },
          { title: 'Visual identity and materials', category: 'Graphic design' },
          { title: 'Custom solutions', category: 'Packaging' },
          { title: 'Indoor and outdoor', category: 'Signage' },
        ],
        bioCta: 'View services',
        valuesLabel: '[how we think]',
        valuesIntro: 'Good work is not born from haste, it is born from decisions. We let go of what is not needed and keep only what has meaning.',
        values: [
          { title: 'Simplicity', description: 'Beauty does not come from adding, it comes from removing. We keep only what is needed.' },
          { title: 'Rigor', description: 'Every color, every cut, every millimeter is checked before it leaves the print shop.' },
          { title: 'Care', description: 'We treat every order as if it were the only one of the day.' },
        ],
        valuesCta: 'See how we work',
        toolsLabel: '[what we work with]',
        tools: ['Offset printing','Vector design','Color management','Die cutting','Finishing','Image editing','Packaging','Recycled paper','Precise measurement','Illustration','Print-ready files','Delivery and logistics'],
        nowLabel: '[now]',
        facts: ['Based in Luanda','Printing every day','Always testing new paper','Attentive to every detail','Open to new projects'],
        discoverLabel: '[discover]',
        discoverTitle: 'Discover a bit of Gráfica Viva',
        discoverSubtitle: 'Draw over the dotted shape to reveal.',
        discoverShapes: [
          { label: 'Draw a pair of scissors', revealText: 'We cut with precision, never by chance.' },
          { label: 'Draw a brush', revealText: 'We design each identity by hand before it goes to the machine.' },
          { label: 'Draw a stamp', revealText: 'Only what passes our quality control leaves the print shop.' },
        ],
        discoverReset: 'Try again',
      },
    },
  },
};

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
  texto: (chave: string, reserva?: string) => string;
  estadoTextos: EstadoCms;
  recarregarTextos: () => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'gv-lang';

export function LanguageProvider({ children, overridesIniciais }: { children: React.ReactNode; overridesIniciais?: Overrides }) {
  const [locale, setLocaleState] = useState<Locale>('pt');
  const [overrides, setOverrides] = useState<Overrides>(overridesIniciais ?? {});
  const [estadoTextos, setEstadoTextos] = useState<EstadoCms>('carregando');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const inicial = (langParam === 'pt' || langParam === 'en') ? langParam : (stored === 'pt' || stored === 'en' ? stored : 'pt');
    setLocaleState(inicial);
    document.documentElement.lang = inicial === 'en' ? 'en' : 'pt-PT';
  }, []);

  useEffect(() => {
    let activo = true;
    fetch('/api/v1/publico/conteudos/textos', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('resposta inválida');
        return (await res.json()) as { dados: TextoApi[] };
      })
      .then(({ dados }) => {
        if (!activo) return;
        const mapa: Overrides = {};
        for (const item of dados ?? []) {
          if (item.chave) mapa[item.chave] = { pt: item.texto ?? '', en: item.textoEn ?? '' };
        }
        // o editor publicado (servidor) tem prioridade sobre os textos antigos
        for (const [k, v] of Object.entries(overridesIniciais ?? {})) {
          mapa[k] = { pt: v.pt || mapa[k]?.pt || '', en: v.en || mapa[k]?.en || '' };
        }
        setOverrides(mapa);
        setEstadoTextos(Object.keys(mapa).length > 0 ? 'sucesso' : 'vazio');
      })
      .catch(() => { if (activo) setEstadoTextos('parcial'); });
    return () => { activo = false; };
  }, [tentativa, overridesIniciais]);

  const recarregarTextos = useCallback(() => setTentativa((n) => n + 1), []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next === 'en' ? 'en' : 'pt-PT';
  };

  const toggleLocale = () => {
    setLocale(locale === 'pt' ? 'en' : 'pt');
  };

  const texto = useCallback((chave: string, reserva = '') => overrides[chave]?.[locale] || reserva, [overrides, locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: aplicarOverrides(dictionaries[locale], overrides, locale),
      texto,
      estadoTextos,
      recarregarTextos,
    }),
    [locale, overrides, texto, estadoTextos, recarregarTextos]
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
