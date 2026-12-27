'use client';

import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../../components/NavBar';
import Footer from '../../components/Footer';
import PageShell from '../../components/homeComponents/PageShell';
import MediaReveal from '../../components/MediaReveal';
import GaleriaImagens from '../../components/GaleriaImagens';
import AccordionGallery from '../../components/AccordionGallery/AccordionGallery';
import { ORCAMENTO_LINK } from '../../lib/constants';
import { useI18n } from '../../lib/LanguageContext';
import { localizeBlogPost, type BlogPost } from '../../data/blog';

type Props = {
  post: BlogPost | null;
  relatedPosts: BlogPost[];
  previousPost: BlogPost | null;
  nextPost: BlogPost | null;
  notFound?: boolean;
};

export default function BlogDetailClient({ post, relatedPosts, previousPost, nextPost, notFound }: Props) {
  const { locale } = useI18n();
  const p = post ? localizeBlogPost(post, locale) : null;
  const related = relatedPosts.map((item) => localizeBlogPost(item, locale));
  const prev = previousPost ? localizeBlogPost(previousPost, locale) : null;
  const next = nextPost ? localizeBlogPost(nextPost, locale) : null;
  const copy = locale === 'en' ? {
    notFoundTitle: 'Article not found',
    notFoundDesc: 'The article you are looking for does not exist or was removed.',
    notFoundCta: 'View all articles',
    gallery: '[gallery]',
    related: '[related articles]',
    keepReading: 'Keep reading',
    ctaTitle: 'Already know what you need?',
    ctaSubtitle: 'Talk to us and request a quote for your next project.',
    quote: 'Request a quote',
    prev: 'Previous article',
    next: 'Next article',
  } : {
    notFoundTitle: 'Artigo não encontrado',
    notFoundDesc: 'O artigo que procura não existe ou foi removido.',
    notFoundCta: 'Ver todos os artigos',
    gallery: '[galeria]',
    related: '[artigos relacionados]',
    keepReading: 'Continuar a ler',
    ctaTitle: 'Já sabe do que precisa?',
    ctaSubtitle: 'Fale connosco e peça um orçamento para o seu próximo projecto.',
    quote: 'Pedir orçamento',
    prev: 'Artigo anterior',
    next: 'Artigo seguinte',
  };

  if (notFound || !p) {
    return (
      <PageShell footer={<Footer />}>
        <Navbar />
        <section className="relative w-full bg-amber-50 px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">{copy.notFoundTitle}</h2>
            <p className="mt-4 text-base text-black/60 sm:text-lg">{copy.notFoundDesc}</p>
            <Link href="/blog" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.notFoundCta}
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell footer={<Footer />}>
      <Navbar />

      <section className="relative w-full bg-amber-50">
        <div className="relative h-[55vh] w-full overflow-hidden sm:h-[65vh] lg:h-[75vh]">
          <MediaReveal poster={p.image} alt={p.title} priority videoSrc="/videos/blog-individual.mp4" className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-widest text-white/70">[{locale === 'en' ? (p.categoryEn ?? p.category) : p.category}]</p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{p.title}</h1>
              <p className="mt-2 text-base text-white/70 sm:text-lg">{p.date}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-base leading-relaxed text-black/70 sm:text-lg">{p.excerpt}</p>
          <div className="mt-12 space-y-8">
            {p.body.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-black/80 sm:text-lg">{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {p.gallery.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 pb-16 lg:px-10 lg:pb-24">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold tracking-widest text-black/40">{copy.gallery}</p>
            <div className="mt-6">
              <GaleriaImagens imagens={p.gallery.map((src) => ({ src, alt: p.title }))} />
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="relative w-full bg-amber-50 px-6 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold tracking-widest text-black/40">{copy.related}</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-black sm:text-3xl">{copy.keepReading}</h2>

            <div className="mt-8 hidden md:block">
              <AccordionGallery
                items={related.map((r) => ({
                  image: r.image,
                  label: r.title,
                  subtitle: `${locale === 'en' ? (r.dateEn ?? r.date) : r.date} · ${locale === 'en' ? (r.categoryEn ?? r.category) : r.category}`,
                  alt: r.title,
                  link: `/blog/${r.slug}`,
                }))}
                defaultIndex={0}
                expandRatio={0.52}
                trigger="hover"
                overlayColor="#0b0b0c"
                accentColor="#e11d48"
                height={420}
                radius={4}
                gap={10}
                grayscale={true}
                showLabels={true}
              />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:hidden">
              {related.map((item) => (
                <Link key={item.slug} href={`/blog/${item.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
                    <Image src={item.image} alt={item.title} fill sizes="(min-width: 640px) 45vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                      <p className="text-xs font-semibold tracking-widest text-white/70">[{locale === 'en' ? (item.categoryEn ?? item.category) : item.category}]</p>
                      <p className="mt-1 text-sm font-semibold text-white sm:text-base">{item.title}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-black/60">{locale === 'en' ? (item.dateEn ?? item.date) : item.date}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{copy.ctaTitle}</h2>
          <p className="mt-6 text-base text-black/60 sm:text-lg">{copy.ctaSubtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={ORCAMENTO_LINK} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {copy.quote}
            </Link>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-4">
          <div>
            {prev ? (
              <Link href={`/blog/${prev.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-black/70 transition-colors hover:text-black">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                {prev.title}
              </Link>
            ) : (
              <span className="text-sm text-black/30">{copy.prev}</span>
            )}
          </div>
          <div>
            {next ? (
              <Link href={`/blog/${next.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-black/70 transition-colors hover:text-black">
                {next.title}
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              </Link>
            ) : (
              <span className="text-sm text-black/30">{copy.next}</span>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
