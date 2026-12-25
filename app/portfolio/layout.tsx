import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portfólio',
  description: 'Projectos reais de impressão, branding e comunicação visual da Gráfica Viva.',
  openGraph: {
    title: 'Portfólio | Gráfica Viva',
    description: 'Projectos reais de impressão, branding e comunicação visual da Gráfica Viva.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
