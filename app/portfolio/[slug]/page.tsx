import type { Metadata } from 'next';
import { SERVICES } from '../../data/servicos';
import { fetchProjeto, fetchProjetos } from '../../lib/cms';
import { criarMetadata } from '../../lib/seo';
import ProjectDetailClient from './ProjectDetailClient';

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchProjeto(slug);

  if (!project) {
    return criarMetadata({
      title: 'Projecto',
      description: 'Projectos de impressão, branding e digital da Gráfica Viva.',
      path: `/portfolio/${slug}`,
    });
  }

  return criarMetadata({
    title: project.title,
    description: project.objective,
    path: `/portfolio/${project.slug}`,
    image: project.image || '/og.png',
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const projects = await fetchProjetos();
  const project = projects.find((item) => item.slug === slug);
  const service = project?.serviceId
    ? SERVICES.find((item) => item.id === project.serviceId)
    : undefined;

  if (!project) {
    return <ProjectDetailClient project={null} relatedProjects={[]} notFound />;
  }

  const relatedProjects = projects.filter(
    (item) => item.slug !== project.slug && item.serviceId === project.serviceId,
  );

  const fallbackRelated = projects.filter(
    (item) => item.slug !== project.slug && !relatedProjects.includes(item),
  );

  const finalRelated = relatedProjects.length > 0
    ? relatedProjects
    : fallbackRelated.slice(0, 3);

  return <ProjectDetailClient project={project} service={service} relatedProjects={finalRelated} />;
}
