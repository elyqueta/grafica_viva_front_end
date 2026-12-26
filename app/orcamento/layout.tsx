import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Pedir orçamento',
  description: 'Peça um orçamento à Gráfica Viva para impressão, branding, design digital ou materiais promocionais.',
  path: '/orcamento',
});

export default function OrcamentoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
