import React from 'react';
import type { Metadata } from 'next';
import ServicesPage from '@/components/pages/ServicesPage';
import { displayPhone, waLink } from '@/components/pages/service-data';
import { getServices, getSettings } from '@/lib/data';
import { getCanonicalUrl, seoTitle } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title =
    settings.services_meta_title ||
    'Enterprise Technology Services | Dream Cyber Security Pakistan';
  return {
    title: { absolute: seoTitle(title) },
    description:
      settings.services_meta_description ||
      'Cybersecurity, bespoke software engineering, AI workflow automations, and enterprise digital solutions engineered to international standards.',
    keywords:
      settings.services_meta_keywords ||
      'cybersecurity services pakistan, software development lahore, SOC monitoring, penetration testing, AI automation',
    alternates: {
      canonical: getCanonicalUrl('/services'),
    },
  };
}

export const revalidate = 60;

export default async function ServicesRoute() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const whatsappNumber = settings.whatsapp_number || '923165478855';
  const whatsappMessage =
    settings.whatsapp_message ||
    'Hello Dream Cyber Security Pakistan, I would like to inquire about your technology services.';

  return (
    <ServicesPage
      services={(services as any[]).map((s) => ({ slug: String(s.slug), title: String(s.title), summary: s.summary }))}
      whatsappHref={waLink(whatsappNumber, whatsappMessage)}
      phone={displayPhone(settings.company_phone, whatsappNumber)}
      stats={{
        projects: String(settings.stat_projects || '').trim(),
        clients: String(settings.stat_clients || '').trim(),
        years: String(settings.stat_experience || '').replace(/\s*years?/i, '').trim(),
      }}
    />
  );
}
