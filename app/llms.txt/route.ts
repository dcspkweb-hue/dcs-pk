import { getServices, getCourses, getPosts, getSettings } from '@/lib/data';
import { getCanonicalUrl, SITE_URL, BUSINESS } from '@/lib/seo';
import { getProjects } from '@/lib/projects';

export const revalidate = 3600;

/** llms.txt for AI search (ChatGPT, Perplexity, Gemini): built from live content so it never goes stale. */
export async function GET() {
  const [services, courses, posts, settings] = await Promise.all([
    getServices().catch(() => []),
    getCourses().catch(() => []),
    getPosts().catch(() => []),
    getSettings().catch(() => ({} as Record<string, string>)),
  ]);

  const phone = settings.company_phone || BUSINESS.phone;
  const email = settings.company_email || BUSINESS.email;
  const line = (title: string, path: string, desc?: string) =>
    `- [${String(title).trim()}](${getCanonicalUrl(path)})${desc ? `: ${String(desc).replace(/\s+/g, ' ').trim()}` : ''}`;

  const body = [
    '# Dream Cyber Security Pakistan',
    '',
    '> Lahore-based cyber security, software development, AI automation, digital marketing and creative services company, with DCS Skill Academy offering practical IT courses onsite in Lahore and online across Pakistan.',
    '',
    `Office: ${settings.company_address || `${BUSINESS.streetAddress}, Lahore ${BUSINESS.postalCode}, Pakistan`}`,
    `Phone / WhatsApp: ${phone}`,
    `Email: ${email}`,
    `Website: ${SITE_URL}`,
    '',
    '## Services',
    '',
    ...services.map((s: any) => line(s.title, `/services/${s.slug}`, s.summary)),
    '',
    '## Courses (DCS Skill Academy, Lahore and online)',
    '',
    ...courses.map((c: any) => line(c.title, `/courses/${c.slug}`, [c.duration, c.overview].filter(Boolean).join('. '))),
    '',
    '## Solution showcases (typical project scopes, timelines and PKR pricing)',
    '',
    ...getProjects().map((p) => line(p.title, `/portfolio/${p.slug}`, p.summary)),
    '',
    '## Guides and articles',
    '',
    ...posts.slice(0, 40).map((p: any) => line(p.title, `/blog/${p.slug}`, p.excerpt)),
    '',
    '## Company',
    '',
    line('About Dream Cyber Security', '/about'),
    line('Our Team', '/team'),
    line('Portfolio', '/portfolio'),
    line('Frequently Asked Questions', '/faq'),
    line('Contact', '/contact'),
    line('XML Sitemap', '/sitemap.xml'),
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
