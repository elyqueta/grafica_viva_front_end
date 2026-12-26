'use client';

import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Preloader from '../Preloader';
import Navbar from '../NavBar';
import Hero from './Hero';
import About from './About';
import Services from './Services';
import Blog from './Blog';
import Contact from './Contact';
import Footer from '../Footer';
import PageShell from './PageShell';
import Needs from './Needs';
import HowItWorks from './HowItWorks';
import WhyUs from './WhyUs';
import Partners from './Partners';
import FinalCta from './FinalCta';

export default function HomePageClient({ publicado, semPreloader }: { publicado: EditorRascunho | null; semPreloader?: boolean }) {
  return (
    <ContentProvider pagina="home" publicado={publicado} modoEmbutidoInicial={!!semPreloader}>
      <PageShell footer={<Footer />}>
        {!semPreloader && <Preloader />}
        <Navbar />
        <Hero />
        <Needs />
        <About />
        <Services />
        <HowItWorks />
        <WhyUs />
        <Partners sectionId="parceiros" />
        <Blog />
        <FinalCta />
        <Contact sectionId="contactos" />
      </PageShell>
    </ContentProvider>
  );
}
