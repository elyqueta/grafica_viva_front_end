'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import ParceirosHero from './ParceirosHero';
import ParceirosGrid from './ParceirosGrid';

export default function ParceirosPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="parceiros" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <ParceirosHero />
        <ParceirosGrid />
      </PageShell>
    </ContentProvider>
  );
}
