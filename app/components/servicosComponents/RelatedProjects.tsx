'use client';

import Image from 'next/image';
import ImagemComFallback from '../ImagemComFallback';
import Link from 'next/link';
import type { PortfolioCard } from '../../data/portfolio';
import AccordionGallery from '../AccordionGallery/AccordionGallery';
import { useEditor } from '../editor/ContentProvider';
import PlaceholderImagem from '../editor/PlaceholderImagem';

type RelatedProjectsProps = {
  projects: PortfolioCard[];
  asDetailLinks?: boolean;
};

/**
 * Prova visual por serviço: nada, uma imagem de destaque, ou uma pequena
 * galeria, consoante quantos projectos reais têm serviceId a apontar para
 * este serviço. Nunca lista todos os projectos, apenas reforça confiança.
 */
export default function RelatedProjects({ projects, asDetailLinks = false }: RelatedProjectsProps) {
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;

  if (projects.length === 0) return null;

  const href = (project: PortfolioCard) =>
    asDetailLinks ? `/portfolio/${project.slug}` : '/portfolio';

  const imagemProjeto = (project: PortfolioCard) => {
    const override = editor?.obterImagemRegisto('projetos', project.slug, 'imagem');
    return override === null ? null : (override || project.image);
  };

  if (projects.length === 1) {
    const project = projects[0];
    const imagem = imagemProjeto(project);
    if (modoEdicao) {
      return (
        <div className="group relative mt-3 block h-40 w-full overflow-hidden rounded-sm sm:h-48">
          {imagem ? (
            <ImagemComFallback
              src={imagem}
              alt={project.title}
              fill
              sizes="(min-width: 1024px) 32vw, 90vw"
              className="object-cover"
            />
          ) : (
            <PlaceholderImagem modoEdicao={modoEdicao} />
          )}
          <button
            type="button"
            data-editor-allow="true"
            aria-label={`Editar imagem de ${project.title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              editor?.seleccionarImagemRegisto('projetos', project.slug, 'imagem', `Projecto › ${project.title}`, e.currentTarget as HTMLElement, project.image ?? null);
            }}
            className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
            title="Editar imagem"
          />
          <p className="absolute bottom-3 left-3 z-10 text-xs font-medium text-white">
            {project.client}
          </p>
        </div>
      );
    }
    return (
      <Link
        href={href(project)}
        className="group relative mt-3 block h-40 w-full overflow-hidden rounded-sm sm:h-48"
      >
        {imagem ? (
          <ImagemComFallback
            src={imagem}
            alt={project.title}
            fill
            sizes="(min-width: 1024px) 32vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-stone-200" />
        )}
        <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/20" />
        <p className="absolute bottom-3 left-3 text-xs font-medium text-white">
          {project.client}
        </p>
      </Link>
    );
  }

  const items = projects.slice(0, 3);

  if (modoEdicao) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((project) => {
          const imagem = imagemProjeto(project);
          return (
            <div key={project.slug} className="group relative block aspect-square overflow-hidden rounded-sm">
              {imagem ? (
                <ImagemComFallback
                  src={imagem}
                  alt={project.title}
                  fill
                  sizes="30vw"
                  className="object-cover"
                />
              ) : (
                <PlaceholderImagem modoEdicao={modoEdicao} />
              )}
              <button
                type="button"
                data-editor-allow="true"
                aria-label={`Editar imagem de ${project.title}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  editor?.seleccionarImagemRegisto('projetos', project.slug, 'imagem', `Projecto › ${project.title}`, e.currentTarget as HTMLElement, project.image ?? null);
                }}
                className="absolute inset-0 z-20 cursor-pointer transition-all hover:ring-2 hover:ring-inset hover:ring-dashed hover:ring-rose-600/70"
                title="Editar imagem"
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="hidden md:block">
        <AccordionGallery
          items={items.map((project) => ({ image: imagemProjeto(project) || project.image, label: project.title, subtitle: project.client, alt: project.title, link: href(project) }))}
          defaultIndex={0}
          expandRatio={0.52}
          trigger="hover"
          overlayColor="#0b0b0c"
          accentColor="#e11d48"
          height={280}
          radius={4}
          gap={8}
          grayscale={true}
          showLabels={true}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:hidden">
        {items.map((project) => {
          const imagem = imagemProjeto(project);
          return (
            <Link
              key={project.slug}
              href={href(project)}
              className="group relative block aspect-square overflow-hidden rounded-sm"
            >
              {imagem ? (
                <ImagemComFallback
                  src={imagem}
                  alt={project.title}
                  fill
                  sizes="30vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-stone-200" />
              )}
              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/20" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
