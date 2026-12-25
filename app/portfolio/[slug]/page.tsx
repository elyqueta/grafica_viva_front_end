import { PROJECTS } from '../../data/portfolio';
import { SERVICES } from '../../data/servicos';
import ProjectDetailClient from './ProjectDetailClient';

type ProjectPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);

  if (!project) {
    return {
      title: 'Projecto | Gráfica Viva',
      description: 'Projectos de impressão, branding e digital da Gráfica Viva.',
    };
  }

  return {
    title: `${project.title} | ${project.client} | Gráfica Viva`,
    description: project.objective,
    openGraph: {
      title: `${project.title} | ${project.client} | Gráfica Viva`,
      description: project.objective,
      images: [{ url: project.image }],
      type: 'article',
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);
  const service = project?.serviceId
    ? SERVICES.find((item) => item.id === project.serviceId)
    : undefined;

  if (!project) {
    return <ProjectDetailClient project={null} relatedProjects={[]} notFound />;
  }

  const relatedProjects = PROJECTS.filter(
    (item) => item.slug !== project.slug && item.serviceId === project.serviceId,
  );

  const fallbackRelated = PROJECTS.filter(
    (item) => item.slug !== project.slug && !relatedProjects.includes(item),
  );

  const finalRelated = relatedProjects.length > 0
    ? relatedProjects
    : fallbackRelated.slice(0, 3);

  return <ProjectDetailClient project={project} service={service} relatedProjects={finalRelated} />;
}
