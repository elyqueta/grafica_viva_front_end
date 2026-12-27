import type { Metadata } from 'next';
import { fetchPaginaPublicada } from '../lib/cms';
import AboutPageClient from '../components/sobreComponents/AboutPageClient';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Sobre Nós',
  description: 'Conheça a história, os valores e a forma de trabalhar da Gráfica Viva em Luanda.',
  path: '/sobre',
});

export default async function AboutPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('sobre');
  return <AboutPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
