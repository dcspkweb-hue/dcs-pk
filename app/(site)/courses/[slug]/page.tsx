import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getCourseBySlug, getCourses, getSettings, getServiceBySlug, getTeam } from '@/lib/data';
import CourseDetailPage from '@/components/pages/CourseDetailPage';
import { campusName, findTeamMember, realVideoUrl, summarizeCourse } from '@/components/pages/course-data';
import { courseOptions } from '@/components/pages/academy';
import { COURSE_EXTRAS, COURSE_EXTRAS_ALIASES } from '@/components/pages/course-extras';
import { displayPhone, serviceName, waLink } from '@/components/pages/service-data';
import JsonLd from '@/components/JsonLd';
import {
  getCanonicalUrl,
  seoTitle,
  seoDescription,
  courseSchema,
  breadcrumbSchema,
  BUSINESS,
  absoluteUrl,
  faqSchema,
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

export default async function CourseDetailRoute({ params }: Props) {
  const [course, settings, allCourses, team] = await Promise.all([
    getCourseBySlug(params.slug),
    getSettings(),
    getCourses(),
    getTeam(),
  ]);

  if (!course) {
    notFound();
  }

  // Alias URLs (e.g. /courses/web-dev) send a 308 to the one canonical course URL
  if (course.slug && course.slug !== params.slug) {
    permanentRedirect(`/courses/${course.slug}`);
  }

  const effectiveTitle = course.title || KNOWN_ACADEMY_SLUGS[params.slug] || 'Academy Course';
  const slug = course.slug || params.slug;
  const whatsappNum = settings.whatsapp_number || '923165478855';
  const whatsappMsg = `Assalam o Alaikum, I would like to inquire about the next batch of ${effectiveTitle} at DCS Academy.`;

  const linkedServiceSlug = COURSE_SERVICE[slug];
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

  // Course-specific FAQs first, then fee, schedule and location answers built from the course record
  const extras = COURSE_EXTRAS[COURSE_EXTRAS_ALIASES[slug] || slug];
  const baseFaqs = extras?.faqs || [];
  const faqs = [
    ...baseFaqs,
    ...seoFaqs.filter((extra) => !baseFaqs.some((b) => b.question.toLowerCase() === extra.question.toLowerCase())),
  ];

  const summaries = (allCourses as any[]).map((c) =>
    summarizeCourse({ slug: String(c.slug || ''), title: String(c.title || ''), overview: c.overview, duration: c.duration })
  );
  const index = summaries.findIndex((c) => c.slug === slug);
  // Other programs: the next three courses in the academy order
  const others = summaries
    .slice(index + 1)
    .concat(summaries.slice(0, Math.max(index, 0)))
    .filter((c) => c.slug !== slug)
    .slice(0, 3);

  const instructorName = String(course.instructor_name || '').trim();
  const member = instructorName ? findTeamMember(instructorName, team as any[]) : undefined;

  return (
    <>
      <JsonLd
        data={[
          courseSchema({
            name: effectiveTitle,
            slug,
            description: [course?.overview, course?.target_audience].filter(Boolean).join(' '),
            duration: course?.duration,
            priceFromPkr: facts.feeFromPkr,
            instructor: course?.instructor_name,
          }),
          breadcrumbSchema([
            { name: 'Courses', path: '/courses' },
            { name: effectiveTitle, path: `/courses/${slug}` },
          ]),
        ]}
      />
      <JsonLd data={faqSchema(faqs)} />
      <CourseDetailPage
        course={{
          ...summarizeCourse({ slug, title: effectiveTitle, overview: course.overview, duration: course.duration }),
          overview: course.overview,
          whatYouWillLearn: course.what_you_will_learn,
          syllabus: course.syllabus,
          targetAudience: course.target_audience,
          videoUrl: realVideoUrl(course.intro_video_url),
          instructor: instructorName
            ? {
                name: instructorName,
                designation: course.instructor_designation,
                bio: course.instructor_bio,
                photo: course.instructor_photo || member?.photo || undefined,
              }
            : undefined,
        }}
        extras={extras}
        faqs={faqs}
        others={others}
        options={courseOptions(summaries)}
        relatedService={
          linkedService
            ? { name: serviceName(linkedService.slug, linkedService.title), href: `/services/${linkedService.slug}` }
            : undefined
        }
        whatsappHref={waLink(whatsappNum, whatsappMsg)}
        phone={displayPhone(settings.company_phone, whatsappNum)}
        campus={campusName(settings.company_address)}
      />
    </>
  );
}
