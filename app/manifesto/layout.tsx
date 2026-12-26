import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Manifesto',
  description: 'O manifesto da Gráfica Viva: clareza, intenção e impressão com propósito.',
  path: '/manifesto',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
