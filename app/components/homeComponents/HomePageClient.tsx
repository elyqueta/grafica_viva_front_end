'use client';

import dynamic from 'next/dynamic';
import { ContentProvider } from '../editor/ContentProvider';
import type { EditorRascunho } from '../../lib/editor-types';
import Preloader from '../Preloader';
import Navbar from '../NavBar';
import Hero from './Hero';
import Footer from '../Footer';
import PageShell from './PageShell';

const Needs = dynamic(() => import('./Needs'));
const About = dynamic(() => import('./About'));
const Services = dynamic(() => import('./Services'));
const HowItWorks = dynamic(() => import('./HowItWorks'));
const WhyUs = dynamic(() => import('./WhyUs'));
const Partners = dynamic(() => import('./Partners'));
const Blog = dynamic(() => import('./Blog'));
const FinalCta = dynamic(() => import('./FinalCta'));
const Contact = dynamic(() => import('./Contact'));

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
