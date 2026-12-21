export const SITE_URL = 'https://www.dreamcybersecurity.pk';
export const BRAND = 'Dream Cyber Security';
export const BRAND_FULL = 'Dream Cyber Security Pakistan';

/**
 * Generates a normalized, unique, self-referencing canonical URL
 * using https://www.dreamcybersecurity.pk as the preferred domain.
 * Strips leading/trailing slashes and query strings to ensure clean URLs.
 */
export function getCanonicalUrl(path: string = ''): string {
  if (!path) return SITE_URL;
  const withoutQuery = path.split('?')[0].split('#')[0];
  const cleanPath = withoutQuery.replace(/^\/+/, '').replace(/\/+$/, '');
  return cleanPath ? `${SITE_URL}/${cleanPath}` : SITE_URL;
}

/** Absolute URL for an asset path such as /images/x.webp */
export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Page <title> that stays under ~60 characters where possible.
 * Long keyword titles (from the admin panel) are used as-is; short ones get the brand appended.
 * The root layout has no title template for these, so the brand is never doubled.
 */
export function seoTitle(title: string, brand: string = BRAND): string {
  const clean = String(title || '').trim();
  if (!clean) return BRAND_FULL;
  if (clean.toLowerCase().includes('dream cyber security')) return clean;
  const withBrand = `${clean} | ${brand}`;
  return withBrand.length <= 65 ? withBrand : clean;
}

/** Meta description trimmed to ~158 characters on a word boundary. */
export function seoDescription(text: string, max: number = 158): string {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/* -------------------------------------------------------------------------
   Business facts used in structured data (kept in one place)
   ------------------------------------------------------------------------- */
export const BUSINESS = {
  legalName: 'Dream Cyber Security',
  streetAddress: 'Central Tower I, 90-B Hali Road, Block B, Gulberg II',
  locality: 'Lahore',
  region: 'Punjab',
  postalCode: '54660',
  country: 'PK',
  phone: '+92-316-5478855',
  email: 'dcsltd.pk@gmail.com',
  logo: `${SITE_URL}/logo.png`,
  /** Cities named as service areas. Lahore is the base; the rest are served remotely or on-site. */
  areaServed: [
    'Lahore',
    'Karachi',
    'Islamabad',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Gujranwala',
    'Sialkot',
    'Peshawar',
    'Quetta',
  ],
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const BUSINESS_ID = `${SITE_URL}/#localbusiness`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

interface SiteSettingsLike {
  site_name?: string;
  company_email?: string;
  company_phone?: string;
  company_address?: string;
  meta_description?: string;
  facebook_url?: string;
  instagram_url?: string;
  linkedin_url?: string;
  twitter_url?: string;
  youtube_url?: string;
}

function toE164Pk(phone?: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return BUSINESS.phone;
  if (digits.startsWith('92')) return `+${digits}`;
  if (digits.startsWith('0')) return `+92${digits.slice(1)}`;
  return `+${digits}`;
}

/** Organization + LocalBusiness + WebSite graph for every page (rendered in the root layout). */
export function siteGraphSchema(settings: SiteSettingsLike) {
  const sameAs = [
    settings.facebook_url,
    settings.instagram_url,
    settings.linkedin_url,
    settings.twitter_url,
    settings.youtube_url,
  ].filter((u): u is string => !!u && /^https?:\/\//.test(u));

  const telephone = toE164Pk(settings.company_phone);
  const email = settings.company_email || BUSINESS.email;
  const address = {
    '@type': 'PostalAddress',
    streetAddress: BUSINESS.streetAddress,
    addressLocality: BUSINESS.locality,
    addressRegion: BUSINESS.region,
    postalCode: BUSINESS.postalCode,
    addressCountry: BUSINESS.country,
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: BRAND_FULL,
        alternateName: ['Dream Cyber Security', 'DCS Pakistan', 'DCS Skill Academy'],
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: BUSINESS.logo },
        description:
          settings.meta_description ||
          'Lahore-based cyber security, software development, AI automation and digital marketing company, with a skills academy for students across Pakistan.',
        email,
        telephone,
        address,
        sameAs,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone,
            email,
            contactType: 'customer service',
            areaServed: 'PK',
            availableLanguage: ['English', 'Urdu'],
          },
        ],
      },
      {
        '@type': 'ProfessionalService',
        '@id': BUSINESS_ID,
        name: BRAND_FULL,
        url: SITE_URL,
        image: BUSINESS.logo,
        logo: BUSINESS.logo,
        telephone,
        email,
        address,
        parentOrganization: { '@id': ORG_ID },
        areaServed: [
          { '@type': 'Country', name: 'Pakistan' },
          ...BUSINESS.areaServed.map((city) => ({ '@type': 'City', name: city })),
        ],
        knowsLanguage: ['en', 'ur'],
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: BRAND_FULL,
        inLanguage: 'en-PK',
        publisher: { '@id': ORG_ID },
      },
    ],
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: getCanonicalUrl(c.path),
    })),
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqSchema(faqs: FaqItem[]) {
  const items = faqs.filter((f) => f.question && f.answer);
  if (items.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      },
    })),
  };
}

export function serviceSchema(opts: {
  name: string;
  slug: string;
  description: string;
  serviceType?: string;
  image?: string;
}) {
  const url = getCanonicalUrl(`/services/${opts.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: opts.name,
    serviceType: opts.serviceType || opts.name,
    description: seoDescription(opts.description, 300),
    url,
    image: opts.image ? absoluteUrl(opts.image) : undefined,
    provider: { '@id': BUSINESS_ID },
    areaServed: [
      { '@type': 'Country', name: 'Pakistan' },
      ...BUSINESS.areaServed.map((city) => ({ '@type': 'City', name: city })),
    ],
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: url,
      servicePhone: BUSINESS.phone,
    },
  };
}

export function courseSchema(opts: {
  name: string;
  slug: string;
  description: string;
  duration?: string;
  priceFromPkr?: number;
  instructor?: string;
}) {
  const url = getCanonicalUrl(`/courses/${opts.slug}`);
  const weeks = String(opts.duration || '').match(/(\d+)\s*Weeks?/i);
  const months = String(opts.duration || '').match(/(\d+)\s*Months?/i);
  const isoDuration = weeks ? `P${weeks[1]}W` : months ? `P${months[1]}M` : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${url}#course`,
    name: opts.name,
    description: seoDescription(opts.description, 300),
    url,
    inLanguage: ['en', 'ur'],
    provider: {
      '@type': 'EducationalOrganization',
      name: 'DCS Skill Academy by Dream Cyber Security',
      sameAs: SITE_URL,
      address: {
        '@type': 'PostalAddress',
        streetAddress: BUSINESS.streetAddress,
        addressLocality: BUSINESS.locality,
        addressRegion: BUSINESS.region,
        postalCode: BUSINESS.postalCode,
        addressCountry: BUSINESS.country,
      },
    },
    offers: opts.priceFromPkr
      ? {
          '@type': 'Offer',
          category: 'Paid',
          price: opts.priceFromPkr,
          priceCurrency: 'PKR',
          availability: 'https://schema.org/InStock',
          url,
        }
      : undefined,
    hasCourseInstance: [
      {
        '@type': 'CourseInstance',
        courseMode: 'Onsite',
        location: {
          '@type': 'Place',
          name: 'Dream Cyber Security, Gulberg II, Lahore',
          address: `${BUSINESS.streetAddress}, ${BUSINESS.locality} ${BUSINESS.postalCode}, Pakistan`,
        },
        courseWorkload: isoDuration,
        instructor: opts.instructor ? { '@type': 'Person', name: opts.instructor } : undefined,
      },
      {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: isoDuration,
        instructor: opts.instructor ? { '@type': 'Person', name: opts.instructor } : undefined,
      },
    ],
  };
}

export function personSchema(opts: { name: string; slug: string; jobTitle?: string; description?: string; image?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: opts.name,
    jobTitle: opts.jobTitle,
    description: opts.description ? seoDescription(opts.description, 300) : undefined,
    image: opts.image ? absoluteUrl(opts.image) : undefined,
    url: getCanonicalUrl(`/team/${opts.slug}`),
    worksFor: { '@id': ORG_ID },
  };
}
