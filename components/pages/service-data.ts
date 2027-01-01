import type { Fact } from './FactsStrip';

/** Short names and card text for each service (the existing /services copy) */
export const SERVICE_CARDS: Record<string, { name: string; short: string; text: string }> = {
  'cybersecurity-services': {
    name: 'Cybersecurity Services',
    short: 'Cybersecurity',
    text: 'Audits, penetration testing and hardening to defend your infrastructure.',
  },
  'web-design-development': {
    name: 'Web Design & Development',
    short: 'Web Design & Development',
    text: 'Fast, secure, SEO-ready websites and web apps built with Next.js and React.',
  },
  'ai-automation-chatbot-development': {
    name: 'AI Automation & Chatbots',
    short: 'AI Automation & Chatbots',
    text: 'AI agents, chatbots and workflow automations that run your business 24/7.',
  },
  'ecommerce-development': {
    name: 'E-commerce Development',
    short: 'E-commerce Development',
    text: 'Conversion-focused stores on Shopify, WooCommerce or fully custom platforms.',
  },
  'software-application-development': {
    name: 'Software & App Development',
    short: 'Software & App Development',
    text: 'Custom software and mobile apps built around your business processes.',
  },
  'cloud-devops-solutions': {
    name: 'Cloud & DevOps Solutions',
    short: 'Cloud & DevOps',
    text: 'Cloud architecture and CI/CD that keep you fast, stable and scalable.',
  },
  'domain-hosting-it-support': {
    name: 'Domain, Hosting & IT Support',
    short: 'Domain, Hosting & IT Support',
    text: 'Reliable domains, hosting, business email and day-to-day IT support.',
  },
  'digital-marketing-seo': {
    name: 'Digital Marketing & SEO',
    short: 'Digital Marketing & SEO',
    text: 'Performance campaigns and SEO that turn traffic into qualified leads.',
  },
  'social-media-management': {
    name: 'Social Media Management',
    short: 'Social Media Management',
    text: 'Consistent, on-brand content and community growth on every platform.',
  },
  'video-editing-motion-graphics': {
    name: 'Video Editing & Motion Graphics',
    short: 'Video Editing & Motion Graphics',
    text: 'Scroll-stopping edits, explainers and motion graphics that tell your story.',
  },
  'graphic-design-branding': {
    name: 'Graphic Design & Branding',
    short: 'Graphic Design & Branding',
    text: 'Identity systems, logos and creatives that make your brand unforgettable.',
  },
};

export const SECURITY_SLUG = 'cybersecurity-services';

export const SERVICE_GROUPS: Array<{ title: string; sub: string; slugs: string[] }> = [
  {
    title: 'Build',
    sub: 'Websites, software and the systems behind them',
    slugs: [
      'web-design-development',
      'ai-automation-chatbot-development',
      'ecommerce-development',
      'software-application-development',
      'cloud-devops-solutions',
      'domain-hosting-it-support',
    ],
  },
  {
    title: 'Grow',
    sub: 'Get found, get noticed, get remembered',
    slugs: [
      'digital-marketing-seo',
      'social-media-management',
      'video-editing-motion-graphics',
      'graphic-design-branding',
    ],
  },
];

export const serviceName = (slug: string, title: string) => SERVICE_CARDS[slug]?.name || title;

/** Form options from the services in the database: cybersecurity, then the Build and Grow order, then any others */
export function serviceOptions(services: Array<{ slug: string; title: string }>) {
  const order = [SECURITY_SLUG, ...SERVICE_GROUPS.flatMap((g) => g.slugs)];
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i < 0 ? order.length : i;
  };
  return [...services].sort((a, b) => rank(a.slug) - rank(b.slug)).map((s) => serviceName(s.slug, s.title));
}

export function waLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** "+92 316 5478855" style, for the phone in the form section */
export function displayPhone(companyPhone: string | undefined, whatsappNumber: string) {
  const raw = companyPhone && companyPhone.trim() ? companyPhone.trim() : whatsappNumber;
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('92') && d.length === 12) return `+92 ${d.slice(2, 5)} ${d.slice(5)}`;
  if (d.startsWith('03') && d.length === 11) return `+92 ${d.slice(1, 4)} ${d.slice(4)}`;
  return raw;
}

const stripTags = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

/**
 * Facts strip: the labelled items of the article's "At a glance" list that fit the strip (up to four).
 * Items that do not fit stay in the article under their heading, so no text is lost.
 */
export function takeFacts(html: string): { html: string; facts: Fact[] } {
  const m = html.match(/<h3[^>]*>At a glance<\/h3>\s*<ul>([\s\S]*?)<\/ul>\s*/i);
  if (!m) return { html, facts: [] };
  const facts: Fact[] = [];
  const rest: string[] = [];
  for (const li of Array.from(m[1].matchAll(/<li>([\s\S]*?)<\/li>/g))) {
    const labelled = li[1].match(/^<strong>([^<]+?):<\/strong>\s*([\s\S]*)$/);
    const value = labelled ? stripTags(labelled[2]) : '';
    if (labelled && value.length <= 80 && facts.length < 4) {
      facts.push({ label: stripTags(labelled[1]), value: value.charAt(0).toUpperCase() + value.slice(1) });
    } else {
      rest.push(li[0]);
    }
  }
  const kept = rest.length ? m[0].replace(m[1], `\n${rest.join('\n')}\n`) : '';
  return { html: html.replace(m[0], kept), facts };
}

/** Splits the article at each <h2>: the intro, then one block per section */
export function splitSections(html: string) {
  const parts = html.split(/(?=<h2[\s>])/);
  const intro = parts[0].startsWith('<h2') ? '' : parts.shift() || '';
  const sections = parts.map((p) => {
    const end = p.indexOf('</h2>') + 5;
    return { heading: p.slice(0, end), body: p.slice(end) };
  });
  return { intro, sections };
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
