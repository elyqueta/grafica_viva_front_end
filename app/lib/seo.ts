import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from './constants';

type SeoInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
};

export function criarMetadata({ title, description, path, image = '/og.png', noIndex }: SeoInput): Metadata {
  const url = new URL(path, SITE_URL).toString();
  const imagemAbs = image.startsWith('http') ? image : new URL(image, SITE_URL).toString();
  const imagens = [{ url: imagemAbs, secureUrl: imagemAbs, type: 'image/png', width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'pt_PT',
      type: 'website',
      images: imagens,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imagemAbs],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export const metadataSemIndex: Metadata = {
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
  description: null,
};
