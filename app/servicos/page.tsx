import type { Metadata } from 'next';
import { fetchPaginaPublicada } from '../lib/cms';
import ServicosPageClient from '../components/servicosComponents/ServicosPageClient';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Serviços',
  description: 'Impressão, branding, digital e promocionais. Conheça os serviços da Gráfica Viva em Luanda.',
  path: '/servicos',
});

export default async function ServicosPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('servicos');
  return <ServicosPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
