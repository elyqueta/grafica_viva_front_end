'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import ContactosHero from './ContactosHero';
import ContactosInfo from './ContactosInfo';
import ContactosMapa from './ContactosMapa';

export default function ContactosPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="contactos" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <ContactosHero />
        <ContactosInfo />
        <ContactosMapa />
      </PageShell>
    </ContentProvider>
  );
}
