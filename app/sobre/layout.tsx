import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sobre nós',
  description: 'Conheça a Gráfica Viva: processo, valores e equipa por trás de cada projecto.',
  openGraph: {
    title: 'Sobre nós | Gráfica Viva',
    description: 'Conheça a Gráfica Viva: processo, valores e equipa por trás de cada projecto.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
