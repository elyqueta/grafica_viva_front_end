import type { Metadata } from 'next';
import { fetchPaginaPublicada } from '../lib/cms';
import ManifestoPageClient from '../components/portfolioComponents/ManifestoPageClient';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Manifesto',
  description: 'O manifesto da Gráfica Viva: clareza, ofício e intenção em cada projecto.',
  path: '/manifesto',
});

export default async function ManifestoPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('manifesto');
  return <ManifestoPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
