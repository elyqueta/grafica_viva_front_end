"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../../lib/LanguageContext";
import EditableText from "../editor/EditableText";

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { number: "01", title: "branco" },
  { number: "02", title: "entropia" },
  { number: "03", title: "pareto" },
  { number: "04", title: "observador" },
  { number: "05", title: "dicotomia" },
  { number: "06", title: "escolha" },
  { number: "07", title: "perda" },
  { number: "08", title: "confiança" },
  { number: "09", title: "resta" },
];

import { WHATSAPP_LINK } from '../../lib/constants';
import MediaReveal from '../MediaReveal';

// vídeo de placeholder para teste de performance, substituir por vídeo real da marca
const MANIFESTO_BRANCO_VIDEO = '/videos/portfolio-manifest.mp4';

/* ------------------------------------------------------------------ */
/* wrapper de cada secção                                             */
/* ------------------------------------------------------------------ */

type ManifestSectionProps = {
  id: string;
  label: string;
  text: string;
  more?: string;
  sectionRef: (el: HTMLElement | null) => void;
  children: ReactNode;
};

function ManifestSection({
  id,
  label,
  text,
  more,
  sectionRef,
  children,
}: ManifestSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const { locale } = useI18n();

  return (
    <section
      ref={sectionRef}
      className="flex min-h-screen flex-col justify-center gap-20 py-20 lg:py-28"
    >
      <div data-manifest-reveal className="max-w-2xl">
        <EditableText id={`pages.manifesto.${id}.label`} as="p" className="text-sm font-semibold tracking-widest text-black/60">
          {label}
        </EditableText>
        <EditableText id={`pages.manifesto.${id}.text`} as="p" className="mt-4 text-xl leading-relaxed text-black sm:text-2xl">
          {text}
        </EditableText>

        {more && (
          <>
            <div
              className={`grid transition-all duration-500 ease-out ${
                expanded
                  ? "mt-4 grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <EditableText id={`pages.manifesto.${id}.more`} as="p" className="text-base text-black/60">{more}</EditableText>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-black/50 transition-colors hover:text-black"
            >
              <span className="h-2 w-2 rounded-full bg-rose-600" />
              {expanded ? (locale === 'en' ? 'Show less' : 'Mostrar menos') : (locale === 'en' ? 'Read manifesto' : 'Ler manifesto')}
            </button>
          </>
        )}
      </div>

      <div
        data-manifest-reveal
        className="flex flex-1 items-center justify-center"
      >
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · branco                                                        */
/* ------------------------------------------------------------------ */

function VisualBranco() {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    const tween = gsap.to(cardRef.current, {
      rotate: 4,
      y: -8,
      duration: 2.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative h-56 w-44 -rotate-2 rounded-sm border border-black/10 bg-white shadow-[0_25px_60px_-25px_rgba(0,0,0,0.35)] sm:h-72 sm:w-56 overflow-hidden"
    >
      <MediaReveal
        poster="https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=700&q=80"
        alt="Branco"
        videoSrc={MANIFESTO_BRANCO_VIDEO}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · entropia                                                      */
/* ------------------------------------------------------------------ */

const DOT_COUNT = 36;

function VisualEntropia() {
  const { locale } = useI18n();
  const dotsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [energised, setEnergised] = useState(false);

  const scatter = (wide: boolean) => {
    dotsRef.current.forEach((dot) => {
      if (!dot) return;
      gsap.to(dot, {
        x: () => gsap.utils.random(wide ? -180 : -70, wide ? 180 : 70),
        y: () => gsap.utils.random(wide ? -110 : -40, wide ? 110 : 40),
        duration: 1.1,
        ease: "power2.out",
      });
    });
  };

  useEffect(() => {
    scatter(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative h-64 w-72 sm:h-72 sm:w-80">
        {Array.from({ length: DOT_COUNT }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              dotsRef.current[i] = el;
            }}
            className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-black/50"
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          setEnergised(true);
          scatter(true);
        }}
        className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-3 text-sm font-semibold text-black/70 transition-colors hover:bg-black/10"
      >
        <span className="h-2 w-2 rounded-full bg-rose-600" />
          {locale === 'en' ? 'Apply energy' : 'Aplicar energia'}
      </button>
      {energised && (
        <p className="text-sm text-black/60">
          {locale === 'en' ? 'order costs energy to maintain' : 'a ordem custa energia para se manter'}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · pareto                                                        */
/* ------------------------------------------------------------------ */

const BAR_COUNT = 18;

function VisualPareto() {
  const { locale } = useI18n();
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [concentrated, setConcentrated] = useState(false);

  const toggle = () => {
    const next = !concentrated;
    setConcentrated(next);
    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const height = next ? Math.max(10, 110 - i * i * 1.05) : 56;
      gsap.to(bar, {
        height,
        duration: 0.6,
        ease: "power2.out",
        delay: i * 0.02,
      });
    });
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex h-44 items-end gap-2 sm:h-52">
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              barsRef.current[i] = el;
            }}
            style={{ height: 56 }}
            className="w-3 rounded-t-sm bg-black/60 sm:w-3.5"
          />
        ))}
      </div>
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-3 text-sm font-semibold text-black/70 transition-colors hover:bg-black/10"
      >
        <span className="h-2 w-2 rounded-full bg-rose-600" />
        {concentrated
          ? (locale === 'en' ? 'distribute evenly' : 'repartir de forma igual')
          : (locale === 'en' ? 'see how value concentrates' : 'ver como o valor se concentra')}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · observador                                                    */
/* ------------------------------------------------------------------ */

function VisualObservador() {
  const { locale } = useI18n();
  const ringsRef = useRef<HTMLDivElement>(null);
  const [approved, setApproved] = useState(false);

  const handleClick = () => {
    setApproved(true);
    if (!ringsRef.current) return;
    gsap.fromTo(
      ringsRef.current.querySelectorAll("[data-ring]"),
      { scale: 0.85, opacity: 0.6 },
      {
        scale: 1.15,
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        stagger: 0.1,
      },
    );
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        ref={ringsRef}
        className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72"
      >
        {[1, 2, 3].map((r) => (
          <div
            key={r}
            data-ring
            className="absolute rounded-full border border-black/15"
            style={{ height: `${r * 32}%`, width: `${r * 32}%` }}
          />
        ))}
        <button
          type="button"
          onClick={handleClick}
          aria-label={locale === 'en' ? 'review proof' : 'observar prova'}
          className="relative flex h-20 w-20 items-center justify-center rounded-full border border-black/30 bg-white transition-transform hover:scale-105"
        >
          <span className="h-3 w-3 rounded-full bg-black" />
        </button>
      </div>
      <p className="text-sm text-black/60">
        {approved
          ? (locale === 'en' ? 'Proof approved, ready for print' : '          Prova aprovada, segue para impressão')
          : (locale === 'en' ? 'Click to review the proof' : '          Clica para rever a prova')}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 05 · dicotomia                                                     */
/* ------------------------------------------------------------------ */

type Side = "tecnico" | "ambos" | "criativo";

const SIDE_TEXT: Record<Side, string> = {
  tecnico:
    "        Este lado mede, calcula e verifica margens antes de qualquer máquina arrancar.",
  ambos:
    "        Os dois lados vivem no mesmo processo, da folha em branco à entrega final.",
  criativo:
    "        Este lado sente o que funciona visualmente, mesmo antes de saber explicar porquê.",
};

function VisualDicotomia() {
  const [side, setSide] = useState<Side>("ambos");

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative flex h-52 w-80 items-center justify-center sm:h-60 sm:w-96">
        <div
          className={`absolute left-1/2 h-48 w-48 -translate-x-[65%] rounded-full border border-black/20 transition-colors duration-300 sm:h-56 sm:w-56 ${
            side !== "criativo" ? "bg-black/15" : "bg-transparent"
          }`}
        />
        <div
          className={`absolute left-1/2 h-48 w-48 -translate-x-[35%] rounded-full border border-black/20 transition-colors duration-300 sm:h-56 sm:w-56 ${
            side !== "tecnico" ? "bg-black/15" : "bg-transparent"
          }`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
        <button
          type="button"
          onClick={() => setSide("tecnico")}
          className={side === "tecnico" ? "text-black" : "text-black/35"}
        >
          O lado técnico
        </button>
        <span className="text-black/20">/</span>
        <button
          type="button"
          onClick={() => setSide("ambos")}
          className={side === "ambos" ? "text-black" : "text-black/35"}
        >
          O ofício
        </button>
        <span className="text-black/20">/</span>
        <button
          type="button"
          onClick={() => setSide("criativo")}
          className={side === "criativo" ? "text-black" : "text-black/35"}
        >
          O lado criativo
        </button>
      </div>

      <p className="max-w-sm text-center text-base text-black/60">
        {SIDE_TEXT[side]}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 06 · escolha                                                       */
/* ------------------------------------------------------------------ */

const PAPERS = [
  "couché 300g",
  "reciclado kraft",
  "verjurado",
  "brilho uv",
  "linho texturado",
];

function VisualEscolha() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const doorsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const openDoor = (i: number) => {
    if (openIndex !== null) return;
    setOpenIndex(i);
    const door = doorsRef.current[i];
    if (door) {
      gsap.to(door, {
        scaleX: 0,
        duration: 0.5,
        ease: "power2.inOut",
        transformOrigin: "left center",
      });
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <p className="text-sm text-black/60">          Cinco papéis, escolhe só um</p>
      <div className="flex gap-3 sm:gap-4">
        {PAPERS.map((paper, i) => (
          <div
            key={paper}
            className="relative h-44 w-14 overflow-hidden rounded-sm bg-black/5 sm:h-52 sm:w-16"
          >
            {openIndex === i && (
              <span className="absolute inset-0 flex items-center justify-center px-1 text-center text-xs font-medium text-black/70">
                {paper}
              </span>
            )}
            <button
              ref={(el) => {
                doorsRef.current[i] = el;
              }}
              type="button"
              onClick={() => openDoor(i)}
              aria-label={`Escolher ${paper}`}
              disabled={openIndex !== null}
              className="absolute inset-0 border border-black/20 bg-amber-50 disabled:cursor-default"
            />
          </div>
        ))}
      </div>
      {openIndex !== null && (
        <p className="text-sm text-black/60">
              Escolheste {PAPERS[openIndex]}, as outras portas ficam fechadas
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 07 · perda                                                         */
/* ------------------------------------------------------------------ */

function VisualPerda() {
  const polyRef = useRef<SVGPolylineElement>(null);
  const pointsRef = useRef<number[]>([50, 50]);
  const [gain, setGain] = useState(0);
  const [loss, setLoss] = useState(0);

  const redraw = () => {
    const poly = polyRef.current;
    if (!poly) return;
    const points = pointsRef.current
      .map(
        (v, i) =>
          `${i * (240 / (pointsRef.current.length - 1 || 1))},${80 - v}`,
      )
      .join(" ");
    poly.setAttribute("points", points);
  };

  const addPoint = (delta: number) => {
    const last = pointsRef.current[pointsRef.current.length - 1];
    pointsRef.current = [
      ...pointsRef.current,
      Math.max(4, Math.min(76, last + delta)),
    ].slice(-12);
    redraw();
  };

  useEffect(() => {
    redraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-8">
      <svg viewBox="0 0 240 80" className="h-32 w-full max-w-sm sm:h-36">
        <polyline
          ref={polyRef}
          fill="none"
          stroke="black"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => {
            setGain((g) => g + 1);
            addPoint(4);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-3 text-sm font-semibold text-black/70 transition-colors hover:bg-black/10"
        >
          <span className="h-2 w-2 rounded-full bg-rose-600" />
          Ganhar folha
        </button>
        <button
          type="button"
          onClick={() => {
            setLoss((l) => l + 1);
            addPoint(-8);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-3 text-sm font-semibold text-black/70 transition-colors hover:bg-black/10"
        >
          <span className="h-2 w-2 rounded-full bg-black/40" />
          Perder folha
        </button>
      </div>
      <p className="text-sm text-black/60">
          Ganhas {gain} folhas / perdes {loss} folhas
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 08 · confiança                                                     */
/* ------------------------------------------------------------------ */

function VisualConfianca() {
  const [meBar, setMeBar] = useState(50);
  const [clientBar, setClientBar] = useState(50);

  const trust = () => {
    setMeBar((v) => Math.min(100, v + 12));
    setClientBar((v) => Math.min(100, v + 8));
  };

  const betray = () => {
    setMeBar((v) => Math.max(0, v - 6));
    setClientBar((v) => Math.max(0, v - 18));
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <div>
        <p className="mb-2 text-sm text-black/60">[nós]</p>
        <div className="h-2.5 w-full rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-black transition-all duration-500"
            style={{ width: `${meBar}%` }}
          />
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-black/60">[cliente]</p>
        <div className="h-2.5 w-full rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-rose-600 transition-all duration-500"
            style={{ width: `${clientBar}%` }}
          />
        </div>
      </div>
      <div className="flex justify-center gap-8 text-sm font-medium">
        <button
          type="button"
          onClick={trust}
          className="text-black/70 transition-colors hover:text-black"
        >
          Confiar
        </button>
        <button
          type="button"
          onClick={betray}
          className="text-black/70 transition-colors hover:text-black"
        >
          Trair
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* componente principal                                               */
/* ------------------------------------------------------------------ */

export default function PortfolioManifest() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const { texto } = useI18n();

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-manifest-intro]", {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
      });

      sectionRefs.current.forEach((section, i) => {
        if (!section) return;

        ScrollTrigger.create({
          trigger: section,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveIndex(i),
          onEnterBack: () => setActiveIndex(i),
        });

        gsap.from(section.querySelectorAll("[data-manifest-reveal]"), {
          opacity: 0,
          y: 24,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const scrollToSection = (i: number) => {
    sectionRefs.current[i]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  return (
    <div ref={containerRef} className="relative w-full bg-amber-50">
      {/* intro */}
      <section className="flex min-h-screen w-full flex-col justify-center px-6 pb-20 pt-36 lg:px-10 lg:pt-44">
        <div className="ml-auto max-w-2xl text-right">
          <div data-manifest-intro>
            <EditableText id="pages.manifesto.intro.label" as="p" className="text-sm font-semibold tracking-widest text-black/60">
              {texto('manifesto.intro.label', '[manifesto]')}
            </EditableText>
          </div>
          <div data-manifest-intro>
            <EditableText id="pages.manifesto.intro.text" as="p" className="mt-8 text-2xl leading-relaxed text-black sm:text-3xl lg:text-4xl">
              {texto('manifesto.intro.text', 'Não vemos o design como decoração. Tiramos o que é desnecessário de uma peça gráfica, de uma frase, de um dia inteiro de trabalho. O que fica não é menos, é mais claro.')}
            </EditableText>
          </div>
          <div data-manifest-intro>
            <EditableText id="pages.manifesto.intro.scroll" as="p" className="mt-12 text-sm text-black/60">
              {texto('manifesto.intro.scroll', 'As ideias começam abaixo, desliza')}
            </EditableText>
          </div>
        </div>
      </section>

      <div className="relative mx-auto flex max-w-7xl gap-12 px-6 lg:px-10">
        {/* sidebar */}
        <aside className="sticky top-1/3 hidden h-fit w-32 shrink-0 self-start lg:block">
          <ul className="space-y-6">
            {NAV_ITEMS.map((item, i) => (
              <li key={item.number}>
                <button
                  type="button"
                  onClick={() => scrollToSection(i)}
                  className="flex items-center gap-3 text-left"
                >
                  <span
                    className={`h-px shrink-0 transition-all duration-300 ${
                      activeIndex === i ? "w-8 bg-black" : "w-4 bg-black/20"
                    }`}
                  />
                  {activeIndex === i && (
                    <span className="flex items-baseline gap-2">
                      <span className="text-xs text-black/60">
                        {item.number}
                      </span>
                      <span className="text-sm font-semibold text-black">
                        {texto(`manifesto.nav.${item.number}`, item.title)}
                      </span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* secções */}
        <div className="flex-1">
          <ManifestSection
            id="01"
            sectionRef={(el) => {
              sectionRefs.current[0] = el;
            }}
            label={texto('manifesto.01.label', '[antes da tinta]')}
            text={texto('manifesto.01.text', 'Todo o trabalho começa aqui. Uma folha sem marcas é pura possibilidade, mas também o maior risco: o primeiro traço decide tudo o que vem a seguir.')}
            more={texto('manifesto.01.more', 'Às vezes a decisão mais difícil de um projecto é não desenhar nada.')}
          >
            <VisualBranco />
          </ManifestSection>

          <ManifestSection
            id="02"
            sectionRef={(el) => {
              sectionRefs.current[1] = el;
            }}
            label={texto('manifesto.02.label', '[o rascunho]')}
            text={texto('manifesto.02.text', 'Uma ideia nasce dispersa, feita de referências, recortes e notas soltas. O nosso trabalho é dar ordem a esse caos antes de ele chegar à máquina.')}
            more={texto('manifesto.02.more', 'A máquina só recebe o ficheiro depois de a ideia ganhar forma.')}
          >
            <VisualEntropia />
          </ManifestSection>

          <ManifestSection
            id="03"
            sectionRef={(el) => {
              sectionRefs.current[2] = el;
            }}
            label={texto('manifesto.03.label', '[a tirania dos poucos]')}
            text={texto('manifesto.03.text', 'O valor não se reparte de forma igual. Um pequeno grupo de clientes e produtos sustenta quase tudo o resto. Escolher bem esse grupo é o verdadeiro ofício.')}
            more={texto('manifesto.03.more', 'Por isso preferimos poucos clientes bem tratados a muitos mal servidos.')}
          >
            <VisualPareto />
          </ManifestSection>

          <ManifestSection
            id="04"
            sectionRef={(el) => {
              sectionRefs.current[3] = el;
            }}
            label={texto('manifesto.04.label', '[o olhar final]')}
            text={texto('manifesto.04.text', 'Uma prova de impressão guarda todos os erros e todos os acertos ao mesmo tempo, até alguém a observar. É o nosso olhar treinado que decide o que sai da gráfica.')}
            more={texto('manifesto.04.more', 'Nenhuma tiragem sai sem essa aprovação final.')}
          >
            <VisualObservador />
          </ManifestSection>

          <ManifestSection
            id="05"
            sectionRef={(el) => {
              sectionRefs.current[4] = el;
            }}
            label={texto('manifesto.05.label', '[o ofício]')}
            text={texto('manifesto.05.text', 'Um lado mede, calcula e verifica margens. O outro lado sente o que funciona visualmente antes de saber explicar porquê. Os dois vivem no mesmo processo.')}
            more={texto('manifesto.05.more', 'Um bom impresso nunca escolhe só um dos dois lados.')}
          >
            <VisualDicotomia />
          </ManifestSection>

          <ManifestSection
            id="06"
            sectionRef={(el) => {
              sectionRefs.current[5] = el;
            }}
            label={texto('manifesto.06.label', '[o peso do sim]')}
            text={texto('manifesto.06.text', 'Escolher é a arte de subtrair. Cada papel e cada acabamento escolhido fecha a porta a todos os outros. Cinco portas, abre só uma.')}
            more={texto('manifesto.06.more', 'Por isso perguntamos sempre antes de decidir por ti.')}
          >
            <VisualEscolha />
          </ManifestSection>

          <ManifestSection
            id="07"
            sectionRef={(el) => {
              sectionRefs.current[6] = el;
            }}
            label={texto('manifesto.07.label', '[o que fica para trás]')}
            text={texto('manifesto.07.text', 'Uma folha desperdiçada pesa mais do que uma folha ganha. Por isso conferimos duas vezes antes de qualquer máquina arrancar.')}
            more={texto('manifesto.07.more', 'Prevenir custa sempre menos do que reimprimir.')}
          >
            <VisualPerda />
          </ManifestSection>

          <ManifestSection
            id="08"
            sectionRef={(el) => {
              sectionRefs.current[7] = el;
            }}
            label={texto('manifesto.08.label', '[confiar antes de imprimir]')}
            text={texto('manifesto.08.text', 'Confiar não é um sentimento, é uma estratégia. Voltamos a trabalhar com quem cumpre, e recomeçamos sempre sem guardar rancor.')}
            more={texto('manifesto.08.more', 'Um fornecedor de confiança poupa tempo a toda a gente.')}
          >
            <VisualConfianca />
          </ManifestSection>

          {/* 09 · resta, secção final sem label/texto padrão */}
          <section
            ref={(el) => {
              sectionRefs.current[8] = el;
            }}
            className="flex min-h-screen flex-col items-center justify-center gap-8 py-20 text-center"
          >
            <p
              data-manifest-reveal
              className="text-3xl font-semibold text-black sm:text-4xl"
            >
              {texto('manifesto.final.text', 'É tudo isto. E é suficiente.')}
            </p>
            <p
              data-manifest-reveal
              className="text-base tracking-widest text-black/60"
            >
              {texto('manifesto.final.brand', '[gráfica viva]')}
            </p>
            <a
              data-manifest-reveal
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-rose-700"
            >
              <span className="h-2 w-2 rounded-full bg-white" />
              {texto('manifesto.final.cta', 'Se algo disto falou contigo, fala connosco')}
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
