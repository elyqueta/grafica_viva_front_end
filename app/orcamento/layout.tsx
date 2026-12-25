import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pedir orçamento',
  description: 'Peça um orçamento para o seu projecto de impressão, branding ou digital.',
  openGraph: {
    title: 'Pedir orçamento | Gráfica Viva',
    description: 'Peça um orçamento para o seu projecto de impressão, branding ou digital.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
