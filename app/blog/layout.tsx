import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Artigos e dicas sobre impressão, branding, design e comunicação visual.',
  openGraph: {
    title: 'Blog | Gráfica Viva',
    description: 'Artigos e dicas sobre impressão, branding, design e comunicação visual.',
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
