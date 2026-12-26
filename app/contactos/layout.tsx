import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Contactos',
  description: 'Contacte a Gráfica Viva por email, telefone ou WhatsApp. Visite o nosso estúdio em Luanda.',
  path: '/contactos',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
