import React from 'react';
import type { Metadata } from 'next';
import CoursesPage from '@/components/pages/CoursesPage';
import { campusName } from '@/components/pages/course-data';
import { displayPhone, waLink } from '@/components/pages/service-data';
import { getCourses, getSettings, getTeam } from '@/lib/data';
import { getCanonicalUrl, seoTitle } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title =
    settings.courses_meta_title ||
    'DCS Academy — Professional IT & AI Courses | Dream Cyber Security Pakistan';
  return {
    title: { absolute: seoTitle(title) },
    description:
      settings.courses_meta_description ||
      'Practical, industry-led courses in AI automation, web engineering, design and computer fundamentals — taught by working professionals from Dream Cyber Security Pakistan.',
    keywords:
      settings.courses_meta_keywords ||
      'cybersecurity courses lahore, ethical hacking training pakistan, ai automation course, web development training, graphic design course lahore',
    alternates: {
      canonical: getCanonicalUrl('/courses'),
    },
  };
}

export const revalidate = 60;

export default async function CoursesRoute() {
  const [courses, settings, team] = await Promise.all([getCourses(), getSettings(), getTeam()]);
  const whatsappNumber = settings.whatsapp_number || '923165478855';
  const whatsappMessage =
    settings.whatsapp_message ||
    'Hello Dream Cyber Security Pakistan, I would like to inquire about your academy training courses.';

  return (
    <CoursesPage
      courses={(courses as any[]).map((c) => ({
        slug: String(c.slug || ''),
        title: String(c.title || ''),
        overview: c.overview,
        duration: c.duration,
        instructor_name: c.instructor_name,
      }))}
      team={(team as any[]).map((t) => ({ name: String(t.name || ''), slug: t.slug, photo: t.photo }))}
      whatsappHref={waLink(whatsappNumber, whatsappMessage)}
      phone={displayPhone(settings.company_phone, whatsappNumber)}
      campus={campusName(settings.company_address)}
    />
  );
}
