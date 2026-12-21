import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getCourseBySlug, getCourses, getSettings, getServiceBySlug } from '@/lib/data';
import CourseDetailPageClient, { CourseData } from '@/components/CourseDetailPageClient';
import JsonLd from '@/components/JsonLd';
import {
  getCanonicalUrl,
  seoTitle,
  seoDescription,
  courseSchema,
  breadcrumbSchema,
  BUSINESS,
  absoluteUrl,
} from '@/lib/seo';
import { SERVICE_IMAGES } from '@/lib/services';
import { courseSeoFaqs, courseShortName, readCourseFacts, COURSE_SERVICE } from '@/lib/seo-content';

export const revalidate = 60;

interface Props {
  params: { slug: string };
}

const KNOWN_ACADEMY_SLUGS: Record<string, string> = {
  'ai-automation': 'AI Automation & Agents',
  'ai-automation-agents': 'AI Automation & Agents',
  'web': 'Enterprise Web Dev',
  'web-dev': 'Enterprise Web Dev',
  'web-development': 'Enterprise Web Dev',
  'enterprise-web-dev': 'Enterprise Web Dev',
  'video-design': 'Video Editing & Graphic Design',
  'video-editing': 'Video Editing & Graphic Design',
  'video-editing-graphic-design': 'Video Editing & Graphic Design',
  'graphic-designing-with-ai': 'Graphic Designing with AI',
  'computer-basics': 'Computer Basics & Office',
  'computer-basics-office': 'Computer Basics & Office',
};

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourseBySlug(params.slug);
  const fallbackTitle = KNOWN_ACADEMY_SLUGS[params.slug];
  const title = course?.title || fallbackTitle;

  if (!title) {
    return { title: { absolute: 'Course Not Found | Dream Cyber Security' } };
  }

  const pageTitle = seoTitle(title, 'DCS Academy');
  const description = seoDescription(
    course?.overview ||
      `Practical ${title} training in Lahore with live projects, onsite and online classes at DCS Skill Academy, Pakistan.`
  );
  const url = getCanonicalUrl(`/courses/${course?.slug || params.slug}`);
  // Courses have no artwork of their own: share the poster of the matching service
  const serviceImage = SERVICE_IMAGES[COURSE_SERVICE[course?.slug || params.slug] || ''];
  const ogImage = serviceImage ? absoluteUrl(serviceImage) : undefined;

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: pageTitle,
      description,
      locale: 'en_PK',
      images: ogImage ? [{ url: ogImage, width: 1254, height: 1254, alt: title }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: pageTitle, description, images: ogImage ? [ogImage] : undefined },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const [course, settings] = await Promise.all([
    getCourseBySlug(params.slug),
    getSettings(),
  ]);

  if (!course) {
    notFound();
  }

  // Alias URLs (e.g. /courses/web-dev) send a 308 to the one canonical course URL
  if (course.slug && course.slug !== params.slug) {
    permanentRedirect(`/courses/${course.slug}`);
  }

  const effectiveTitle = course.title || KNOWN_ACADEMY_SLUGS[params.slug] || 'Academy Course';
  const whatsappNum = settings.whatsapp_number || '923165478855';

  const learningOutcomes = course?.what_you_will_learn
    ? course.what_you_will_learn.split('\n').map((p: string) => p.trim()).filter((p: string) => p.length > 0)
    : undefined;

  const syllabusModules = course?.syllabus
    ? course.syllabus.split('\n').map((m: string) => m.trim()).filter((m: string) => m.length > 0).map((title: string, idx: number) => ({
        week: `${idx + 1}`,
        title: title,
        subtitle: 'Comprehensive practical coverage',
        topics: [title, 'Hands-on lab exercises', 'Live project implementation'],
        project: `Practical Module ${idx + 1} Exercise`,
      }))
    : undefined;

  const courseData: CourseData = {
    slug: params.slug,
    title: effectiveTitle,
    overview: course?.overview,
    duration: course?.duration,
    intro_video_url: course?.intro_video_url,
    learning_outcomes: learningOutcomes,
    modules: syllabusModules,
    mentor: course?.instructor_name
      ? {
          name: course.instructor_name,
          designation: course.instructor_designation || 'Senior Faculty Mentor',
          bio: course.instructor_bio || 'Experienced practitioner leading hands-on training labs at DCS Academy.',
        }
      : undefined,
  };

  const linkedServiceSlug = COURSE_SERVICE[course.slug || params.slug];
  const linkedService = linkedServiceSlug ? await getServiceBySlug(linkedServiceSlug) : null;
  const shortName = courseShortName(effectiveTitle);
  const facts = readCourseFacts(course?.overview);
  const seoFaqs = courseSeoFaqs({
    shortName,
    duration: course?.duration,
    overview: course?.overview,
    address: settings.company_address || `${BUSINESS.streetAddress}, Lahore ${BUSINESS.postalCode}, Pakistan`,
    phone: '+92 316 5478855',
  });

  return (
    <>
      <JsonLd
        data={[
          courseSchema({
            name: effectiveTitle,
            slug: course.slug || params.slug,
            description: [course?.overview, course?.target_audience].filter(Boolean).join(' '),
            duration: course?.duration,
            priceFromPkr: facts.feeFromPkr,
            instructor: course?.instructor_name,
          }),
          breadcrumbSchema([
            { name: 'Courses', path: '/courses' },
            { name: effectiveTitle, path: `/courses/${course.slug || params.slug}` },
          ]),
        ]}
      />
      <CourseDetailPageClient
        course={courseData}
        extraFaqs={seoFaqs}
        relatedService={
          linkedService ? { title: linkedService.title, href: `/services/${linkedService.slug}` } : undefined
        }
        whatsappNumber={whatsappNum}
      />
    </>
  );
}
