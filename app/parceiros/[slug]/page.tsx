import type { Metadata } from 'next';
import { fetchParceiros } from '../../lib/cms';
import { criarMetadata } from '../../lib/seo';
import PartnerDetailClient from './PartnerDetailClient';

type ParceiroPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ParceiroPageProps): Promise<Metadata> {
  const { slug } = await params;
  const partners = await fetchParceiros();
  const partner = partners.find((item) => item.slug === slug);

  if (!partner) {
    return criarMetadata({
      title: 'Parceiro',
      description: 'Parceiros da Gráfica Viva.',
      path: `/parceiros/${slug}`,
    });
  }

  return criarMetadata({
    title: partner.name,
    description: partner.description,
    path: `/parceiros/${partner.slug}`,
    image: partner.logo || '/og.png',
  });
}

export default async function ParceiroPage({ params }: ParceiroPageProps) {
  const { slug } = await params;
  const partners = await fetchParceiros();
  const partner = partners.find((item) => item.slug === slug);
  if (!partner) return <PartnerDetailClient partner={null} notFound />;
  return <PartnerDetailClient partner={partner} />;
}
