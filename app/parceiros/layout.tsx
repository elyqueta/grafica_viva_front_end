import type { Metadata } from 'next';
import { criarMetadata } from '../lib/seo';

export const metadata: Metadata = criarMetadata({
  title: 'Parceiros',
  description: 'Conheça as marcas e parceiros que trabalham com a Gráfica Viva.',
  path: '/parceiros',
});

export default function ParceirosLayout({ children }: { children: React.ReactNode }) {
  return children;
}
