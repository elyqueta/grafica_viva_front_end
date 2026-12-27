'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import AboutStatement from './AboutStatement';
import AboutBio from './AboutBio';
import AboutTools from './AboutTools';
import AboutValues from './AboutValues';
import AboutDiscover from './AboutDiscover';

export default function AboutPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="sobre" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <AboutStatement />
        <AboutBio />
        <AboutTools />
        <AboutValues />
        <AboutDiscover />
      </PageShell>
    </ContentProvider>
  );
}
