/**
 * SEO content helpers shared by server pages (schema) and client pages (visible content).
 * Everything here is derived from content the business already publishes (admin panel / DB),
 * so the FAQ schema always matches what visitors can read on the page.
 */
import type { FaqItem } from './seo';

export interface DescriptionSections {
  intro: string[];
  faqs: FaqItem[];
}

/**
 * Splits a long service/course description into an intro and question/answer pairs.
 * A sentence ending in "?" starts a new question; the sentences after it form the answer.
 */
export function splitDescription(text: string = ''): DescriptionSections {
  const clean = String(text).replace(/\r/g, '').trim();
  if (!clean) return { intro: [], faqs: [] };

  const sentences = clean
    .split(/\n+/)
    .flatMap((para) => para.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/))
    .map((s) => s.trim())
    .filter(Boolean);

  const intro: string[] = [];
  const faqs: FaqItem[] = [];
  let current: FaqItem | null = null;

  for (const s of sentences) {
    if (s.endsWith('?')) {
      if (current && current.answer) faqs.push(current);
      current = { question: s, answer: '' };
    } else if (current) {
      current.answer = current.answer ? `${current.answer} ${s}` : s;
    } else {
      intro.push(s);
    }
  }
  if (current && current.answer) faqs.push(current);

  // Group intro sentences into short paragraphs of up to 3 sentences
  const introParas: string[] = [];
  for (let i = 0; i < intro.length; i += 3) {
    introParas.push(intro.slice(i, i + 3).join(' '));
  }

  return { intro: introParas, faqs };
}

/* -------------------------------------------------------------------------
   Internal linking: each service points to the matching academy course,
   supporting blog posts and sibling services (topic clusters).
   ------------------------------------------------------------------------- */
export interface ServiceLinks {
  serviceType: string;
  course?: string;
  posts: string[];
  services: string[];
}

export const SERVICE_LINKS: Record<string, ServiceLinks> = {
  'cybersecurity-services': {
    serviceType: 'Cyber security services, VAPT and penetration testing',
    course: 'cyber-security-course',
    posts: ['top-5-cybersecurity-essentials-2026'],
    services: ['cloud-devops-solutions', 'web-design-development', 'domain-hosting-it-support'],
  },
  'web-design-development': {
    serviceType: 'Website design and web development',
    course: 'web-development',
    posts: ['how-to-choose-web-development-services-in-pakistan'],
    services: ['ecommerce-development', 'digital-marketing-seo', 'domain-hosting-it-support'],
  },
  'ecommerce-development': {
    serviceType: 'E-commerce website development',
    course: 'web-development',
    posts: ['blog-ecommerce-business-in-pakistan-guide', 'ecommerce-services'],
    services: ['web-design-development', 'digital-marketing-seo', 'social-media-management'],
  },
  'ai-automation-chatbot-development': {
    serviceType: 'AI automation and WhatsApp chatbot development',
    course: 'ai-automation',
    posts: ['whatsapp-ai-chatbot-creation-a-guide-for-pakistani-businesses', 'blog-ai-automation-course-pakistan'],
    services: ['software-application-development', 'digital-marketing-seo', 'web-design-development'],
  },
  'digital-marketing-seo': {
    serviceType: 'Digital marketing and SEO services',
    course: 'digital-marketing-seo',
    posts: ['blog-best-digital-marketing-agencies-in-lahore'],
    services: ['social-media-management', 'web-design-development', 'graphic-design-branding'],
  },
  'social-media-management': {
    serviceType: 'Social media management',
    course: 'digital-marketing-seo',
    posts: ['blog-best-digital-marketing-agencies-in-lahore'],
    services: ['digital-marketing-seo', 'graphic-design-branding', 'video-editing-motion-graphics'],
  },
  'video-editing-motion-graphics': {
    serviceType: 'Video editing and motion graphics',
    course: 'video-editing-graphic-design',
    posts: ['video-editing-effects', 'how-to-edit-videos-10-steps-every-beginner-should-know'],
    services: ['graphic-design-branding', 'social-media-management', 'digital-marketing-seo'],
  },
  'graphic-design-branding': {
    serviceType: 'Graphic design and branding',
    course: 'graphic-designing-with-ai',
    posts: ['graphic-design-posters-10-design-rules-every-beginner-should-know'],
    services: ['video-editing-motion-graphics', 'social-media-management', 'web-design-development'],
  },
  'software-application-development': {
    serviceType: 'Custom software and mobile app development',
    course: 'web-development',
    posts: ['software-developer'],
    services: ['web-design-development', 'cloud-devops-solutions', 'ai-automation-chatbot-development'],
  },
  'cloud-devops-solutions': {
    serviceType: 'Cloud and DevOps services',
    course: 'cyber-security-course',
    posts: [],
    services: ['cybersecurity-services', 'software-application-development', 'domain-hosting-it-support'],
  },
  'domain-hosting-it-support': {
    serviceType: 'Domain registration, web hosting and IT support',
    course: 'computer-basics',
    posts: ['how-to-choose-web-development-services-in-pakistan'],
    services: ['web-design-development', 'cybersecurity-services', 'cloud-devops-solutions'],
  },
};

/** Course slug -> the service it feeds into (reverse links from the academy). */
export const COURSE_SERVICE: Record<string, string> = {
  'cyber-security-course': 'cybersecurity-services',
  'web-development': 'web-design-development',
  'ai-automation': 'ai-automation-chatbot-development',
  'digital-marketing-seo': 'digital-marketing-seo',
  'video-editing-graphic-design': 'video-editing-motion-graphics',
  'graphic-designing-with-ai': 'graphic-design-branding',
  'computer-basics': 'domain-hosting-it-support',
};

export interface RelatedLink {
  title: string;
  href: string;
  kind: 'course' | 'post' | 'service' | 'project';
}

/* -------------------------------------------------------------------------
   Course facts read from the course overview text, e.g.
   "... Fee PKR 45–50k. Tue/Thu/Sat classes, onsite or online."
   ------------------------------------------------------------------------- */
export interface CourseFacts {
  feeText?: string;
  feeFromPkr?: number;
  schedule?: string;
  online: boolean;
}

export function readCourseFacts(overview: string = ''): CourseFacts {
  const text = String(overview);
  const fee = text.match(/PKR\s*([\d,.]+)(?:\s*[–-]\s*([\d,.]+))?\s*(k)?/i);
  let feeText: string | undefined;
  let feeFromPkr: number | undefined;
  if (fee) {
    const mult = fee[3] ? 1000 : 1;
    const from = Math.round(parseFloat(fee[1].replace(/,/g, '')) * mult);
    const to = fee[2] ? Math.round(parseFloat(fee[2].replace(/,/g, '')) * mult) : undefined;
    feeFromPkr = from;
    feeText = to ? `PKR ${from.toLocaleString('en-US')} to ${to.toLocaleString('en-US')}` : `PKR ${from.toLocaleString('en-US')}`;
  }
  const sched = text.match(/((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:\/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun))+)/);
  const dayNames: Record<string, string> = {
    Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday',
  };
  const schedule = sched
    ? sched[1]
        .split('/')
        .map((d) => dayNames[d] || d)
        .join(', ')
        .replace(/, ([^,]+)$/, ' and $1')
    : undefined;
  return { feeText, feeFromPkr, schedule, online: /online/i.test(text) };
}

/** Pakistan-intent FAQs for a course, built only from facts in the course record. */
export function courseSeoFaqs(opts: {
  shortName: string;
  duration?: string;
  overview?: string;
  address: string;
  phone: string;
}): FaqItem[] {
  const facts = readCourseFacts(opts.overview);
  const faqs: FaqItem[] = [];

  if (facts.feeText) {
    faqs.push({
      question: `What is the fee for the ${opts.shortName} course in Lahore?`,
      answer: `The current fee is ${facts.feeText}. The exact fee and payment options are confirmed at admission. Call or WhatsApp ${opts.phone} for the next batch.`,
    });
  }

  if (opts.duration || facts.schedule) {
    const parts = [
      opts.duration ? `The course runs for ${opts.duration.toLowerCase()}.` : '',
      facts.schedule ? `Classes are held on ${facts.schedule}.` : '',
    ].filter(Boolean);
    faqs.push({
      question: `How long is the ${opts.shortName} course and when are classes held?`,
      answer: parts.join(' '),
    });
  }

  if (facts.online) {
    faqs.push({
      question: `Can I take this ${opts.shortName} course online from anywhere in Pakistan?`,
      answer: `Yes. You can attend onsite at our Gulberg II campus in Lahore or join the live online classes from Karachi, Islamabad, Rawalpindi, Faisalabad, Multan or anywhere else in Pakistan.`,
    });
  }

  faqs.push({
    question: `Where is the ${opts.shortName} course held in Lahore?`,
    answer: `Onsite classes are held at Dream Cyber Security, ${opts.address}.`,
  });

  return faqs;
}

/** Short label for a course, e.g. "Cyber Security Course in Lahore (...)" -> "Cyber Security". */
export function courseShortName(title: string): string {
  return String(title)
    .replace(/\s*[(–|:-].*$/, '')
    .replace(/\s+(Course|Training).*$/i, '')
    .replace(/\s+in\s+(Lahore|Pakistan).*$/i, '')
    .trim() || title;
}
