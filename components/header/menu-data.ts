/**
 * The header's menus: one list read by the desktop mega menus and the mobile menu.
 * Service names and card texts come from the services pages (SERVICE_CARDS); drawings come from
 * components/pages/drawings. Courses are not listed here: they come from the database (Header props).
 */
import { SERVICE_CARDS } from '@/components/pages/service-data';
import { SERVICE_DRAWINGS, SECURITY_MAP_SVG, courseDrawing, type DrawingTone } from '@/components/pages/drawings';
import * as D from './drawings';

export type MenuKey = 'services' | 'academy' | 'company' | 'insights';

export interface MenuItem {
  /** Link text, and the title on the picture card */
  title: string;
  href: string;
  /** Text on the picture card */
  text: string;
  /** Trusted static SVG markup from components/pages/drawings */
  drawing: string;
  /** Colour of the picture card */
  tone: DrawingTone;
  /** Short line under a large link */
  lead?: string;
}

export interface MenuGroup {
  title: string;
  sub: string;
  items: MenuItem[];
}

export interface MenuStrip {
  /** Bold start of the sand strip, then the rest of the sentence */
  lead: string;
  text: string;
  links: Array<{ label: string; href: string }>;
}

const service = (slug: string, tone: DrawingTone, lead?: string): MenuItem => ({
  title: SERVICE_CARDS[slug].name,
  href: `/services/${slug}`,
  text: SERVICE_CARDS[slug].text,
  drawing: slug === 'cybersecurity-services' ? SECURITY_MAP_SVG : SERVICE_DRAWINGS[slug].svg,
  tone,
  lead,
});

export const SERVICES_MENU = {
  feature: service('cybersecurity-services', 'navy', 'Find the weak points before attackers do.'),
  groups: [
    {
      title: 'Build',
      sub: 'Websites, software and systems',
      items: [
        service('web-design-development', 'ind'),
        service('software-application-development', 'navy'),
        service('ai-automation-chatbot-development', 'sand'),
        service('ecommerce-development', 'ind'),
        service('cloud-devops-solutions', 'sand'),
        service('domain-hosting-it-support', 'ind'),
      ],
    },
    {
      title: 'Grow',
      sub: 'Get found and remembered',
      items: [
        service('digital-marketing-seo', 'navy'),
        service('social-media-management', 'sand'),
        service('video-editing-motion-graphics', 'ind'),
        service('graphic-design-branding', 'navy'),
      ],
    },
  ] as MenuGroup[],
  strip: {
    lead: 'Business Startup Package.',
    text: 'Brand, website, cloud and compliance in 21 days.',
    links: [
      { label: 'Claim startup package', href: '/contact?type=quote&service=startup-package' },
      { label: 'Explore all services', href: '/services' },
    ],
  } as MenuStrip,
};

const page = (title: string, href: string, lead: string, drawing: string, tone: DrawingTone): MenuItem => ({
  title,
  href,
  text: lead,
  lead,
  drawing,
  tone,
});

export const COMPANY_MENU = {
  items: [
    page('About Our Firm', '/about', 'Our mission, security standards and leadership', D.COMPANY_ABOUT, 'navy'),
    page('Leadership & Team', '/team', 'The engineers, designers and trainers you will work with', D.COMPANY_TEAM, 'sand'),
    page('Careers', '/team#careers', 'We’re hiring. Join our growing team', D.COMPANY_CAREERS, 'ind'),
  ],
  strip: {
    lead: 'Visit us.',
    text: 'Central Tower I, 90-B Hali Road, Gulberg II, Lahore',
    links: [{ label: 'Contact us', href: '/contact' }],
  } as MenuStrip,
};

export const INSIGHTS_MENU = {
  items: [
    page('Delivered Portfolio', '/portfolio', 'Real client projects and case studies', D.INSIGHTS_PORTFOLIO, 'sand'),
    page('Video Gallery', '/videos', 'Showreels, demonstrations and tech demos', D.INSIGHTS_VIDEOS, 'ind'),
    page('Threat Advisories & Blog', '/blog', 'Latest cybersecurity insights and updates', D.INSIGHTS_BLOG, 'navy'),
    page('Knowledgebase & FAQ', '/faq', 'Answers to common questions', D.INSIGHTS_FAQ, 'sand'),
  ],
  strip: {
    lead: 'Have a question?',
    text: 'Our team replies within 2–4 business hours.',
    links: [{ label: 'Contact us', href: '/contact' }],
  } as MenuStrip,
};

export const ACADEMY_STRIP: MenuStrip = {
  lead: 'Next batch enrolling.',
  text: 'Onsite in Gulberg II, Lahore, or live online.',
  links: [
    { label: 'Ask about admission', href: '/contact?type=admission' },
    { label: 'View all courses', href: '/courses' },
  ],
};

/** A course as the header receives it from the layout (fee and length worked out on the server) */
export interface NavCourse {
  title: string;
  slug: string;
  status?: string;
  /** One line for the picture card */
  text?: string;
  /** "2 months" */
  length?: string;
  /** Set only when the duration is in months */
  months?: number;
  /** "PKR 45–50k" */
  feeShort?: string;
}

/** Used only when the database gives no courses: titles and links, no durations or fees */
export const FALLBACK_NAV_COURSES: NavCourse[] = [
  { title: 'AI Automation & Agents', slug: 'ai-automation' },
  { title: 'Enterprise Web Dev', slug: 'web-development' },
  { title: 'Graphic Designing with AI', slug: 'graphic-designing-with-ai' },
  { title: 'Video Editing with AI', slug: 'video-editing-graphic-design' },
  { title: 'Computer Basics & Office', slug: 'computer-basics' },
];

export const courseItem = (c: NavCourse): MenuItem => {
  const d = courseDrawing(c.slug);
  return { title: c.title, href: `/courses/${c.slug}`, text: c.text || '', drawing: d.svg, tone: d.tone };
};

/** Every service in menu order: the feature first, then Build, then Grow (the card order) */
export const SERVICE_ITEMS: MenuItem[] = [
  SERVICES_MENU.feature,
  ...SERVICES_MENU.groups.flatMap((g) => g.items),
];

/** Top-level items of the bar, in order */
export const TOP_ITEMS: Array<
  { kind: 'link'; label: string; href: string } | { kind: 'menu'; label: string; key: MenuKey }
> = [
  { kind: 'link', label: 'Home', href: '/' },
  { kind: 'menu', label: 'Services', key: 'services' },
  { kind: 'menu', label: 'Academy', key: 'academy' },
  { kind: 'menu', label: 'Company', key: 'company' },
  { kind: 'menu', label: 'Insights', key: 'insights' },
  { kind: 'link', label: 'Contact', href: '/contact' },
];

/** Which top-level item the current page belongs to */
export function sectionOf(pathname: string): MenuKey | 'home' | 'contact' | null {
  const p = pathname.replace(/\/$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/services' || p.startsWith('/services/')) return 'services';
  if (p === '/courses' || p.startsWith('/courses/')) return 'academy';
  if (p === '/about' || p === '/team' || p.startsWith('/team/')) return 'company';
  if (p === '/portfolio' || p === '/videos' || p === '/faq' || p === '/blog' || p.startsWith('/blog/')) return 'insights';
  if (p === '/contact') return 'contact';
  return null;
}
