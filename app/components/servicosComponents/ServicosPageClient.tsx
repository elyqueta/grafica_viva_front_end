'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import ServicosHero from './ServicosHero';
import ServicosGrid from './ServicosGrid';
import ServicosGuia from './ServicosGuia';
import ServicosProcesso from './ServicosProcesso';
import ServicosCtaFinal from './ServicosCtaFinal';

export default function ServicosPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="servicos" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <ServicosHero />
        <ServicosGrid />
        <ServicosGuia />
        <ServicosProcesso />
        <ServicosCtaFinal />
      </PageShell>
    </ContentProvider>
  );
}
