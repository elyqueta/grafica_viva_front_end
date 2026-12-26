'use client';

import { usePathname } from 'next/navigation';

export function TransicaoPagina({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="t-route-page">
      {children}
    </div>
  );
}
