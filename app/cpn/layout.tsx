import type { Metadata } from 'next';
import './cpn-transitions.css';

export const metadata: Metadata = {
  title: {
    absolute: 'Gestão',
  },
  description: null,
  openGraph: null,
  twitter: null,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function CpnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
