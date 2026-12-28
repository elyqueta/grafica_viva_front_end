import { fetchPaginaPublicada } from '../lib/cms';
import ParceirosPageClient from '../components/parceirosComponents/ParceirosPageClient';

export default async function ParceirosPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('parceiros');
  return <ParceirosPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
