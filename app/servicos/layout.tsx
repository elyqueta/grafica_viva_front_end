import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Serviços',
  description: 'Serviços de impressão, branding, sinalética, brindes e soluções digitais da Gráfica Viva.',
  openGraph: {
    title: 'Serviços | Gráfica Viva',
    description: 'Serviços de impressão, branding, sinalética, brindes e soluções digitais da Gráfica Viva.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
