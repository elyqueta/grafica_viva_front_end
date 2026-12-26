import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Sobre nós',
  description: 'Conheça a Gráfica Viva, o estúdio criativo em Luanda dedicado a impressão, branding, digital e promocionais.',
  path: '/sobre',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
