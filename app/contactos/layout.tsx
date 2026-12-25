import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contactos',
  description: 'Fale com a Gráfica Viva. Estamos em Luanda para apoiar o seu projecto.',
  openGraph: {
    title: 'Contactos | Gráfica Viva',
    description: 'Fale com a Gráfica Viva. Estamos em Luanda para apoiar o seu projecto.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
