import { SITE } from '@/data/site';

export interface Crumb {
  name: string;
  path: string;
}

export function absUrl(path = '/', base: string = SITE.url): string {
  const b = base.replace(/\/$/, '');
  if (!path || path === '/') return `${b}/`;
  return `${b}${path.startsWith('/') ? path : `/${path}`}`;
}

export function organizationLd(base: string = SITE.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: SITE.name,
    alternateName: 'TriArch Megah Indonesia',
    url: `${base}/`,
    logo: absUrl('/images/logo/triarch-mark.webp', base),
    description: SITE.description,
    slogan: SITE.tagline,
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.office.city,
      addressRegion: SITE.office.region,
      addressCountry: 'ID'
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+62-823-2125-7972',
        contactType: 'customer service',
        availableLanguage: ['id']
      }
    ],
    areaServed: SITE.areaServed.map((name) => ({ '@type': 'AdministrativeArea', name })),
    knowsAbout: [
      'Konstruksi & Sipil',
      'Arsitektur & Desain Interior',
      'Sistem Tata Udara (HVAC) & ME',
      'Pemeliharaan Fasilitas'
    ]
  };
}

export function websiteLd(base: string = SITE.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: SITE.name,
    url: `${base}/`,
    inLanguage: 'id',
    publisher: { '@id': `${base}/#organization` }
  };
}

export function breadcrumbLd(items: Crumb[], base: string = SITE.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absUrl(item.path, base)
    }))
  };
}

export function projectListLd(
  projects: { title: string; slug: string }[],
  base: string = SITE.url
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Portofolio Proyek PT TriArch Megah Indonesia',
    itemListElement: projects.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absUrl(`/portofolio/${p.slug}`, base),
      name: p.title
    }))
  };
}
