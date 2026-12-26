import type { Metadata } from 'next';
import { fetchPaginaPublicada } from './lib/cms';
import HomePageClient from './components/homeComponents/HomePageClient';
import { criarMetadata } from './lib/seo';
import { SITE_NAME } from './lib/constants';

export const metadata: Metadata = {
  ...criarMetadata({
    title: SITE_NAME,
    description: 'Soluções gráficas em impressão, branding, digital e promocionais em Luanda.',
    path: '/',
  }),
  title: { absolute: SITE_NAME },
};

export default async function Home({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('home');
  return <HomePageClient publicado={dados?.publicado ?? null} semPreloader={params?.editar === '1'} />;
}
