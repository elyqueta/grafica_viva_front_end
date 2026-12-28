import type { Metadata } from 'next';
import { fetchPaginaPublicada } from '../lib/cms';
import ContactosPageClient from '../components/contactosComponents/ContactosPageClient';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Contactos',
  description: 'Fale com a Gráfica Viva em Luanda. Peça orçamento ou tire dúvidas por telefone, email ou WhatsApp.',
  path: '/contactos',
});

export default async function ContactosPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const params = await searchParams;
  const dados = await fetchPaginaPublicada('contactos');
  return <ContactosPageClient publicado={dados?.publicado ?? null} modoEmbutidoInicial={params?.editar === '1'} />;
}
