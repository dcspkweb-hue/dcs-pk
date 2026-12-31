import React from 'react';
import type { Metadata } from 'next';
import { getSettings, getServices, getCourses, getPortfolio, getPosts } from '@/lib/data';
import { getCanonicalUrl } from '@/lib/seo';
import HomeV2 from '@/components/home/HomeV2';
import HeroEarth from '@/components/home/HeroEarth';

export const revalidate = 60; // ISR cache

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteName = settings.site_name || 'Dream Cyber Security Pakistan';
  const metaTitle = settings.meta_title || `${siteName} | Cyber Defense & IT Solutions`;
  const metaDesc =
    settings.meta_description ||
    'Premier international-standard cybersecurity firm, bespoke software engineering, AI workflow automations, and training academy in Pakistan.';

  return {
    title: { absolute: metaTitle },
    description: metaDesc,
    alternates: {
      canonical: getCanonicalUrl('/'),
    },
  };
}

async function getData() {
  const [settings, allServices, allCourses, allPortfolio, allPosts] = await Promise.all([
    getSettings(),
    getServices(),
    getCourses(),
    getPortfolio(),
    getPosts(),
  ]);

  return {
    settings,
    services: allServices.slice(0, 12),
    courses: allCourses.slice(0, 4),
    portfolio: allPortfolio.slice(0, 4),
    posts: allPosts.slice(0, 3),
  };
}

/** The hero shows one short line: whole sentences up to the limit, and always at least the first. */
function shortIntro(text: string, limit = 130): string {
  const sentences = text.trim().split(/(?<=[.!?])\s+/);
  let out = sentences[0];
  for (const s of sentences.slice(1)) {
    if (out.length + 1 + s.length > limit) break;
    out += ` ${s}`;
  }
  return out;
}

export default async function HomePage() {
  const { settings, services, courses, portfolio, posts } = await getData();

  const heroTag = settings.hero_tag || 'Cyber security services in Lahore';
  const heroTitlePrefix = settings.hero_title_prefix || 'We find your weak';
  const heroTitleHighlight = settings.hero_title_highlight || 'spots before hackers do';
  const heroDesc =
    settings.hero_description ||
    'Penetration testing, SOC monitoring and incident response for businesses across Pakistan.';
  const statProjects = settings.stat_projects || '250+';
  const statClients = settings.stat_clients || '180+';
  const statExperience = settings.stat_experience || '8+ Years';

  // Fallback services if db empty
  const displayServices =
    services.length > 0
      ? services
      : [
          {
            title: 'Cybersecurity Services',
            slug: 'cybersecurity-services',
            icon: 'shield-lock',
            summary:
              'Vulnerability assessments, penetration testing, and 24/7 SOC defensive monitoring.',
          },
          {
            title: 'AI Automation & Chatbots',
            slug: 'ai-automation-chatbot-development',
            icon: 'cpu',
            summary:
              'Autonomous workflows, custom LLM agents, and conversational intelligence.',
          },
          {
            title: 'Web Design & Development',
            slug: 'web-design-development',
            icon: 'globe',
            summary:
              'High-performance, secure, responsive enterprise digital platforms.',
          },
          {
            title: 'Software & App Development',
            slug: 'software-application-development',
            icon: 'code',
            summary:
              'Bespoke enterprise software, custom workflow CRM, and secure APIs.',
          },
          {
            title: 'Cloud & DevOps Solutions',
            slug: 'cloud-devops-solutions',
            icon: 'cloud',
            summary:
              'Scalable AWS, Azure, and GCP architectures with automated CI/CD.',
          },
          {
            title: 'E-commerce Development',
            slug: 'ecommerce-development',
            icon: 'shopping-cart',
            summary:
              'Secure, scalable digital commerce architectures and custom payment gateways.',
          },
          {
            title: 'Video Editing & Motion Graphics',
            slug: 'video-editing-motion-graphics',
            icon: 'video',
            summary:
              'Cinematic post-production, corporate showreels, and 3D visual reels.',
          },
          {
            title: 'Domain, Hosting & IT Support',
            slug: 'domain-hosting-it-support',
            icon: 'server',
            summary:
              'Hardened enterprise domain hosting, server infrastructure, and IT support.',
          },
        ];

  // Sanitize services to pure plain objects with primitive values for CyberServiceWheel Client Component
  const wheelServices = displayServices.map((s: any) => ({
    title: String(s.title || ''),
    slug: String(s.slug || ''),
    icon: String(s.icon || ''),
    summary: String(s.summary || ''),
    tagline: String(s.tagline || ''),
  }));

  // Sanitize homepage section props to avoid serializing full blog HTML & unused syllabus arrays in SSR HTML
  const homeSettings = {
    company_intro_video: String(settings.company_intro_video || ''),
    whatsapp_number: String(settings.whatsapp_number || ''),
  };

  const homeCourses = courses.map((c: any) => ({
    title: String(c.title || ''),
    slug: String(c.slug || ''),
    duration: String(c.duration || ''),
    summary: String(c.summary || ''),
    overview: String(c.overview || ''),
    tag: String(c.tag || ''),
  }));

  const homePosts = posts.map((p: any) => ({
    title: String(p.title || ''),
    slug: String(p.slug || ''),
    category: String(p.category || ''),
    excerpt: String(p.excerpt || ''),
    meta_description: String(p.meta_description || ''),
    image: String(p.featured_image || ''),
  }));

  return (
    <>
      {/* Hero: night-side Earth with service signals around Lahore */}
      <HeroEarth
        tag={heroTag}
        titlePrefix={heroTitlePrefix}
        titleHighlight={heroTitleHighlight}
        desc={shortIntro(heroDesc)}
        whatsappHref={`https://wa.me/${settings.whatsapp_number || '923165478855'}?text=${encodeURIComponent(
          settings.whatsapp_message || 'Hello Dream Cyber Security Pakistan, I require assistance.'
        )}`}
        stats={[
          { value: statProjects, label: 'Projects delivered', short: 'Projects' },
          { value: statClients, label: 'Clients served', short: 'Clients' },
          { value: statExperience.replace(/\s*years?/i, '').trim() || '8+', label: 'Years of experience', short: 'Years' },
          { value: '2–4h', label: 'Reply in business hours', short: 'Reply' },
        ]}
      />

      {/* Home sections below the hero (redesign v2) */}
      <HomeV2
        services={wheelServices}
        courses={homeCourses}
        posts={homePosts}
        whatsappNumber={homeSettings.whatsapp_number}
      />
    </>
  );
}
