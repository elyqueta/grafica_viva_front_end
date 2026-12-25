import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manifesto',
  description: 'O manifesto da Gráfica Viva sobre design, processo e identidade visual.',
  openGraph: {
    title: 'Manifesto | Gráfica Viva',
    description: 'O manifesto da Gráfica Viva sobre design, processo e identidade visual.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
