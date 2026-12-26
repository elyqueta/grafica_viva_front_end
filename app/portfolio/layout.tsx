import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Portfólio',
  description: 'Projectos de impressão, branding e design desenvolvidos pela Gráfica Viva.',
  path: '/portfolio',
});

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
