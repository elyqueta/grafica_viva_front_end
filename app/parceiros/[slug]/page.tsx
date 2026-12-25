import { PARTNERS } from '../../data/partners';
import PartnerDetailClient from './PartnerDetailClient';

type ParceiroPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return PARTNERS.map((partner) => ({
    slug: partner.slug,
  }));
}

export async function generateMetadata({ params }: ParceiroPageProps) {
  const { slug } = await params;
  const partner = PARTNERS.find((item) => item.slug === slug);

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
  const partner = PARTNERS.find((item) => item.slug === slug);
  if (!partner) return <PartnerDetailClient partner={null} notFound />;
  return <PartnerDetailClient partner={partner} />;
}
