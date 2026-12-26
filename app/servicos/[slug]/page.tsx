import { fetchProjetos, fetchServicos } from '../../lib/cms';
import ServicoDetailClient from './ServicoDetailClient';

type ServicePageProps = {
  params: {
    slug: string;
  };
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ServicePageProps) {
  const { slug } = await params;
  const services = await fetchServicos();
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return {
      title: 'Serviço | Gráfica Viva',
      description: 'Serviços de impressão, branding e digital da Gráfica Viva.',
    };
  }

  return {
    title: `${service.title} | Gráfica Viva`,
    description: service.description,
    openGraph: {
      title: `${service.title} | Gráfica Viva`,
      description: service.description,
      images: [{ url: service.image }],
      type: 'website',
    },
  };
}

export default async function ServicoPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [services, projects] = await Promise.all([fetchServicos(), fetchProjetos()]);
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return <ServicoDetailClient service={null as any} relatedProjects={[]} relatedServices={[]} notFound />;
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
