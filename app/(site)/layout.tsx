import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WebsiteScrollAnimations from '@/components/WebsiteScrollAnimations';
import { getCourses, getSettings } from '@/lib/data';
import { summarizeCourse } from '@/components/pages/course-data';

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [courses, settings] = await Promise.all([
    getCourses(),
    getSettings(),
  ]);

  const navCourses = (Array.isArray(courses) ? courses : []).map((c: any) => ({
    title: String(c.title || ''),
    slug: String(c.slug || ''),
    duration: String(c.duration || ''),
    overview: String(c.overview || ''),
    badge: String(c.badge || ''),
    status: String(c.status || 'active'),
  }));

  // The header menu shows each course's length and short fee, read from the course data here on the server
  const headerCourses = navCourses.map((c) => {
    const s = summarizeCourse(c);
    return {
      title: c.title,
      slug: c.slug,
      status: c.status,
      text: s.oneLiner,
      length: s.length,
      months: s.months,
      feeShort: s.feeShort,
    };
  });

  return (
    <>
      <Header
        courses={headerCourses}
        siteName={settings.site_name}
        whatsappNumber={settings.whatsapp_number}
      />
      <main id="main-content">{children}</main>
      <Footer
        courses={navCourses}
        whatsappNumber={settings.whatsapp_number}
        whatsappMessage={settings.whatsapp_message}
        companyEmail={settings.company_email}
        companyPhone={settings.company_phone}
        companyAddress={settings.company_address}
      />
      <WebsiteScrollAnimations />
    </>
  );
}
