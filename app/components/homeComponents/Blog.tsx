"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { localizeBlogPost, type BlogPost } from "../../data/blog";
import { fetchArtigos } from "../../lib/cms";
import { useI18n } from "../../lib/LanguageContext";
import { useEditor } from '../editor/ContentProvider';
import EditableText from '../editor/EditableText';

gsap.registerPlugin(ScrollTrigger);

export default function Blog() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [basePosts, setBasePosts] = useState<BlogPost[]>([]);
  const [carregando, setCarregando] = useState(true);
  const { t, locale } = useI18n();
  const editor = useEditor();
  const modoEmbutido = editor?.modoEmbutido ?? false;
  const modoEdicao = editor?.modoEdicao ?? false;
  useEffect(() => { fetchArtigos().then((d) => setBasePosts(Array.isArray(d) ? d : [])).catch(() => undefined).finally(() => setCarregando(false)); }, []);
  const posts = basePosts.map((p) => localizeBlogPost(p, locale));

  const isMobile = () => window.innerWidth < 1024;

  const handleItemClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    index: number,
  ) => {
    if (isMobile() && activeIndex !== index) {
      e.preventDefault();
      setActiveIndex(index);
    }
  };

  useEffect(() => {
    if (!sectionRef.current || modoEmbutido) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-blog-reveal]", {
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
      id="blog"
      ref={sectionRef}
      className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-20"
    >
      <div className="mx-auto max-w-3xl">
        <div data-blog-reveal className="text-center">
          <EditableText id="home.blog.label" as="p" className="text-xs font-semibold tracking-widest text-black/60">{t.home.blog.label}</EditableText>
          <EditableText id="home.blog.title" as="h2" className="mt-2 text-2xl font-extrabold text-black sm:text-3xl" tamanhos={{P:'text-xl sm:text-2xl',M:'text-2xl sm:text-3xl',G:'text-3xl sm:text-4xl'}} classNameTamanho="text-2xl sm:text-3xl">{t.home.blog.title}</EditableText>
        </div>

        <div className="mt-10 divide-y divide-black/10 border-y border-black/10">
          {carregando && posts.length === 0 ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="block py-6">
                <div className="flex items-baseline gap-4">
                  <div className="h-3 w-4 animate-pulse rounded-sm bg-black/10" />
                  <div className="h-7 w-2/3 animate-pulse rounded-sm bg-black/10" />
                </div>
                <div className="mt-3 space-y-2 pl-8">
                  <div className="h-4 w-full max-w-md animate-pulse rounded-sm bg-black/10" />
                  <div className="h-3 w-20 animate-pulse rounded-sm bg-black/10" />
                </div>
              </div>
            ))
          ) : posts.slice(0, 3).map((post, index) => {
            const isActive = index === activeIndex;
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                data-blog-reveal
                onMouseEnter={() => setActiveIndex(index)}
                onClick={(e) => handleItemClick(e, index)}
                className="relative block py-6"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-xs text-black/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3
                    className={`text-xl font-semibold transition-colors duration-300 sm:text-2xl ${
                      isActive ? "text-black" : "text-black/35"
                    }`}
                  >
                    {post.title}
                  </h3>
                </div>

                <div
                  className={`grid transition-all duration-500 ease-out ${
                    isActive
                      ? "mt-3 grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden pl-8">
                    <p className="text-sm text-black/60 sm:text-base">
                      {post.excerpt}
                    </p>
                    <p className="mt-2 text-xs text-black/60">{post.date}</p>
                  </div>
                </div>
                {modoEdicao && (
                  <button
                    type="button"
                    data-editor-allow="true"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); const base = basePosts.find((bp) => bp.slug === post.slug); editor?.seleccionarTextoRegisto('artigos', post.slug, `Artigo › ${post.title}`, e.currentTarget as HTMLElement, { titulo: editor?.obterCampoRegisto('artigos', post.slug, 'titulo') ?? (base?.title ?? ''), tituloEn: editor?.obterCampoRegisto('artigos', post.slug, 'tituloEn') ?? (base?.titleEn ?? ''), resumo: editor?.obterCampoRegisto('artigos', post.slug, 'resumo') ?? (base?.excerpt ?? ''), resumoEn: editor?.obterCampoRegisto('artigos', post.slug, 'resumoEn') ?? (base?.excerptEn ?? ''), categoria: editor?.obterCampoRegisto('artigos', post.slug, 'categoria') ?? (base?.category ?? ''), categoriaEn: editor?.obterCampoRegisto('artigos', post.slug, 'categoriaEn') ?? (base?.categoryEn ?? ''), data: editor?.obterCampoRegisto('artigos', post.slug, 'data') ?? (base?.date ?? ''), dataEn: editor?.obterCampoRegisto('artigos', post.slug, 'dataEn') ?? (base?.dateEn ?? '') }); }}
                    className="absolute right-0 top-6 rounded-full border border-black/15 bg-white/90 px-3 py-1 text-[10px] font-semibold text-black/70 hover:bg-white"
                    aria-label={`Editar texto de ${post.title}`}
                  >Editar texto</button>
                )}
              </Link>
            );
          })}
        </div>

        <div data-blog-reveal className="mt-8 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full bg-black/5 px-5 py-2.5 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <EditableText id="home.blog.cta" as="span" tipo="botao">{t.home.blog.cta}</EditableText>
          </Link>
        </div>
      </div>
    </section>
  );
}
