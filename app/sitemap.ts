import { MetadataRoute } from 'next';
import { getServices, getCourses, getPosts, getTeam } from '@/lib/data';
import seedData from '@/database/seed-data.json';
import { getCanonicalUrl, absoluteUrl } from '@/lib/seo';
import { SERVICE_IMAGES } from '@/lib/services';
import { getProjects } from '@/lib/projects';

export const revalidate = 3600;

/** Real last-modified date from the record, so Google sees which pages actually changed. */
function lastMod(item: any): Date | undefined {
  const raw = item?.updatedAt || item?.published_at || item?.createdAt;
  const d = raw ? new Date(raw) : undefined;
  return d && !isNaN(d.getTime()) ? d : undefined;
}

function newest(items: any[]): Date | undefined {
  const dates = items.map(lastMod).filter((d): d is Date => !!d);
  return dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, courses, posts, team] = await Promise.all([
    getServices().catch(() => []),
    getCourses().catch(() => []),
    getPosts().catch(() => []),
    getTeam().catch(() => []),
  ]);

  // Listing pages take the date of their newest child, the home page the newest of everything
  const staticPages: Array<{ path: string; priority: number; freq: 'daily' | 'weekly' | 'monthly' | 'yearly'; date?: Date }> = [
    { path: '/', priority: 1.0, freq: 'daily', date: newest([...services, ...courses, ...posts]) },
    { path: '/services', priority: 0.95, freq: 'weekly', date: newest(services) },
    { path: '/courses', priority: 0.95, freq: 'weekly', date: newest(courses) },
    { path: '/blog', priority: 0.85, freq: 'daily', date: newest(posts) },
    { path: '/about', priority: 0.7, freq: 'monthly' },
    { path: '/contact', priority: 0.8, freq: 'monthly' },
    { path: '/faq', priority: 0.7, freq: 'monthly' },
    { path: '/portfolio', priority: 0.6, freq: 'monthly' },
    { path: '/team', priority: 0.6, freq: 'monthly', date: newest(team) },
    { path: '/videos', priority: 0.5, freq: 'monthly' },
    { path: '/privacy', priority: 0.2, freq: 'yearly' },
    { path: '/terms', priority: 0.2, freq: 'yearly' },
  ];

  const staticUrls: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: getCanonicalUrl(p.path),
    lastModified: p.date,
    changeFrequency: p.freq,
    priority: p.priority,
  }));

  const serviceUrls: MetadataRoute.Sitemap = services.map((s: any) => ({
    url: getCanonicalUrl(`/services/${s.slug}`),
    lastModified: lastMod(s),
    changeFrequency: 'weekly',
    priority: 0.9,
    images: SERVICE_IMAGES[s.slug] ? [absoluteUrl(SERVICE_IMAGES[s.slug])] : undefined,
  }));

  const courseUrls: MetadataRoute.Sitemap = courses.map((c: any) => ({
    url: getCanonicalUrl(`/courses/${c.slug}`),
    lastModified: lastMod(c),
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  // Posts with their own canonical pointing elsewhere are left out (only list URLs we want indexed)
  const postUrls: MetadataRoute.Sitemap = posts
    .filter((p: any) => {
      const own = getCanonicalUrl(`/blog/${p.slug}`);
      const canonical = p.canonical_url?.trim();
      return !canonical || canonical === own;
    })
    .map((p: any) => ({
      url: getCanonicalUrl(`/blog/${p.slug}`),
      lastModified: lastMod(p),
      changeFrequency: 'monthly',
      priority: 0.75,
      images: p.featured_image && /^https?:\/\//.test(p.featured_image) ? [p.featured_image] : undefined,
    }));

  const teamUrls: MetadataRoute.Sitemap = team
    .filter((m: any) => m.slug)
    .map((m: any) => ({
      url: getCanonicalUrl(`/team/${m.slug}`),
      lastModified: lastMod(m),
      changeFrequency: 'yearly',
      priority: 0.4,
    }));

  const projectUrls: MetadataRoute.Sitemap = getProjects().map((p) => ({
    url: getCanonicalUrl(`/portfolio/${p.slug}`),
    lastModified: p.updated ? new Date(p.updated) : undefined,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: p.image ? [absoluteUrl(p.image)] : undefined,
  }));

  const landingUrls: MetadataRoute.Sitemap = (seedData.landingPages || []).map((l: any) => ({
    url: getCanonicalUrl(`/landing/${l.slug}`),
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  return [...staticUrls, ...serviceUrls, ...courseUrls, ...projectUrls, ...postUrls, ...teamUrls, ...landingUrls];
}
