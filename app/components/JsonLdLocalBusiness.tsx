import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME, SITE_URL } from '../lib/constants';

export function JsonLdLocalBusiness() {
  const partes = CONTACT_ADDRESS.split(',').map((p) => p.trim());
  const [streetAddress, addressLocality, addressCountry] = [partes[0] ?? CONTACT_ADDRESS, partes[1] ?? 'Luanda', partes[2] ?? 'Angola'];
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_NAME,
    url: SITE_URL,
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality,
      addressCountry,
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
