'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Navbar from '../NavBar';
import Footer from '../Footer';
import PageShell from '../homeComponents/PageShell';
import BlogHero from './BlogHero';
import BlogList from './BlogList';

export default function BlogPageClient({ publicado, modoEmbutidoInicial }: { publicado: EditorRascunho | null; modoEmbutidoInicial?: boolean }) {
  return (
    <ContentProvider pagina="blog" publicado={publicado} modoEmbutidoInicial={!!modoEmbutidoInicial}>
      <PageShell footer={<Footer />}>
        <Navbar />
        <BlogHero />
        <BlogList />
      </PageShell>
    </ContentProvider>
  );
}
