import type { Metadata } from 'next';
import { fetchPaginaPublicada } from '../lib/cms';
import PortfolioPageClient from '../components/portfolioComponents/PortfolioPageClient';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Portfólio',
  description: 'Projectos de impressão, branding e design gráfico desenvolvidos pela Gráfica Viva.',
  path: '/portfolio',
});

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('portfolio');
  return <PortfolioPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
