import React from 'react';
import type { Metadata } from 'next';
import PortfolioPageClient from '@/components/PortfolioPageClient';
import ProjectShowcaseGrid from '@/components/ProjectShowcaseGrid';
import JsonLd from '@/components/JsonLd';
import { getProjects } from '@/lib/projects';
import { getPortfolio, getSettings } from '@/lib/data';
import { getCanonicalUrl, seoTitle, breadcrumbSchema } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title =
    settings.portfolio_meta_title ||
    'Client Projects & Technical Case Studies | Dream Cyber Security Pakistan';
  return {
    title: { absolute: seoTitle(title) },
    description:
      settings.portfolio_meta_description ||
      'Enterprise case studies delivered across cybersecurity audits, high-concurrency web portals, 3D motion explainers and autonomous AI agents.',
    keywords:
      settings.portfolio_meta_keywords ||
      'cybersecurity portfolio pakistan, enterprise web projects lahore, threat explainer 3d video, autonomous ai agents karachi',
    alternates: {
      canonical: getCanonicalUrl('/portfolio'),
    },
  };
}

export const revalidate = 60;

export default async function PortfolioPage() {
  const [items, settings] = await Promise.all([
    getPortfolio(),
    getSettings(),
  ]);

  const projects = getProjects();
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Solution showcases by Dream Cyber Security',
    itemListElement: projects.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: getCanonicalUrl(`/portfolio/${p.slug}`),
      name: p.title,
    })),
  };

  return (
    <>
    <JsonLd data={[itemList, breadcrumbSchema([{ name: 'Portfolio', path: '/portfolio' }])]} />
    <PortfolioPageClient
      initialItems={JSON.parse(JSON.stringify(items))}
      whatsappNumber={settings.whatsapp_number || '923165478855'}
    />
    <ProjectShowcaseGrid projects={projects} />
    </>
  );
}
