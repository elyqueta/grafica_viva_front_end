import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Serviços',
  description: 'Serviços de impressão, branding, design digital e materiais promocionais da Gráfica Viva em Luanda.',
  path: '/servicos',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
