import { SERVICES } from '../../data/servicos';
import { PROJECTS } from '../../data/portfolio';
import ServicoDetailClient from './ServicoDetailClient';

type ServicePageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return SERVICES.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = SERVICES.find((item) => item.slug === slug);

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
  const service = SERVICES.find((item) => item.slug === slug);

  if (!service) {
    return <ServicoDetailClient service={null as any} relatedProjects={[]} relatedServices={[]} notFound />;
  }

  const relatedProjects = PROJECTS.filter(
    (project) => project.serviceId === service.id,
  );

  const relatedServices = SERVICES.filter((item) => item.id !== service.id);

  return (
    <ServicoDetailClient
      service={service}
      relatedProjects={relatedProjects}
      relatedServices={relatedServices}
    />
  );
}
