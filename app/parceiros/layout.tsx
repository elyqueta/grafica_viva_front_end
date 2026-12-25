import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Parceiros',
  description: 'Marcas e parceiros que confiam na Gráfica Viva.',
  openGraph: {
    title: 'Parceiros | Gráfica Viva',
    description: 'Marcas e parceiros que confiam na Gráfica Viva.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
