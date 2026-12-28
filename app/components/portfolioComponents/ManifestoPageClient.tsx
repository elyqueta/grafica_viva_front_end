'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import PortfolioManifest from './PortfolioManifest';

export default function ManifestoPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="manifesto" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <PortfolioManifest />
      </PageShell>
    </ContentProvider>
  );
}
