"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../../lib/LanguageContext";
import {
  Printer,
  PenTool,
  Palette,
  Scissors,
  Layers,
  Image as ImageIcon,
  Package,
  Recycle,
  Ruler,
  Paintbrush,
  FileText,
  Truck,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const ICONS = [Printer, PenTool, Palette, Scissors, Layers, ImageIcon, Package, Recycle, Ruler, Paintbrush, FileText, Truck];

export default function AboutTools() {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useI18n();

  const tools = t.pages.about.tools.map((label, index) => ({
    label,
    Icon: ICONS[index] ?? Printer,
  }));

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-tools-heading]", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
      });

      gsap.from("[data-tool-item]", {
        opacity: 0,
        y: 16,
        scale: 0.9,
        duration: 0.5,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: { trigger: "[data-tools-grid]", start: "top 85%" },
      });

      gsap.from("[data-fact-item]", {
        opacity: 0,
        x: -16,
        duration: 0.5,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: "[data-facts-list]", start: "top 85%" },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32"
    >
      <div data-tools-heading className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold tracking-widest text-black/40">
          {t.pages.about.toolsLabel}
        </p>
      </div>

      <div
        data-tools-grid
        className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6"
      >
        {tools.map(({ label, Icon }) => (
          <div
            key={label}
            data-tool-item
            className="group relative flex aspect-square items-center justify-center rounded-sm bg-black/5 transition-colors hover:bg-black/10"
          >
            <Icon className="h-6 w-6 text-black/60 transition-colors group-hover:text-black" />

            <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-black px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              {label}
            </span>
          </div>
        ))}
      </div>

      <div
        data-facts-list
        className="mx-auto mt-24 max-w-md text-center sm:text-left"
      >
        <p className="text-xs font-semibold tracking-widest text-black/40">
          {t.pages.about.nowLabel}
        </p>
        <ul className="mt-6 space-y-3">
          {t.pages.about.facts.map((fact) => (
            <li
              key={fact}
              data-fact-item
              className="text-base text-black/70 sm:text-lg"
            >
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
