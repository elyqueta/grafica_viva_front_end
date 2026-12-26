import { fetchParceiros } from '../../lib/cms';
import PartnerDetailClient from './PartnerDetailClient';

type ParceiroPageProps = {
  params: {
    slug: string;
  };
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ParceiroPageProps) {
  const { slug } = await params;
  const partners = await fetchParceiros();
  const partner = partners.find((item) => item.slug === slug);

  if (!partner) {
    return {
      title: 'Parceiro | Gráfica Viva',
      description: 'Parceiros da Gráfica Viva.',
    };
  }

  return {
    title: `${partner.name} | Gráfica Viva`,
    description: partner.description,
    openGraph: {
      title: `${partner.name} | Gráfica Viva`,
      description: partner.description,
      images: [{ url: partner.logo }],
      type: 'website',
    },
  };
}

export default async function ParceiroPage({ params }: ParceiroPageProps) {
  const { slug } = await params;
  const partners = await fetchParceiros();
  const partner = partners.find((item) => item.slug === slug);
  if (!partner) return <PartnerDetailClient partner={null} notFound />;
  return <PartnerDetailClient partner={partner} />;
}
