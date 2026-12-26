import type { Metadata } from 'next';
import { fetchProjetos, fetchServicos } from '../../lib/cms';
import { criarMetadata } from '../../lib/seo';
import ServicoDetailClient from './ServicoDetailClient';

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const services = await fetchServicos();
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return criarMetadata({
      title: 'Serviço',
      description: 'Serviços de impressão, branding e digital da Gráfica Viva.',
      path: `/servicos/${slug}`,
    });
  }

  return criarMetadata({
    title: service.title,
    description: service.description,
    path: `/servicos/${service.slug}`,
    image: service.image || '/og.png',
  });
}

export default async function ServicoPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [services, projects] = await Promise.all([fetchServicos(), fetchProjetos()]);
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return <ServicoDetailClient service={null} relatedProjects={[]} relatedServices={[]} notFound />;
  }

  const relatedProjects = projects.filter((project) => project.serviceId === service.id);
  const relatedServices = services.filter((item) => item.id !== service.id);

  return (
    <ServicoDetailClient
      service={service}
      relatedProjects={relatedProjects}
      relatedServices={relatedServices}
    />
  );
}
