import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ServiceDetailPageView, { paragraphsHtml } from '@/components/pages/ServiceDetailPage';
import { displayPhone, serviceOptions, waLink } from '@/components/pages/service-data';
import JsonLd from '@/components/JsonLd';
import { getServiceBySlug, getServices, getSettings, getCourses, getPosts } from '@/lib/data';
import {
  getCanonicalUrl,
  seoTitle,
  seoDescription,
  serviceSchema,
  breadcrumbSchema,
  faqSchema,
  absoluteUrl,
} from '@/lib/seo';
import { SERVICE_IMAGES } from '@/lib/services';
import { splitDescription, SERVICE_LINKS, type RelatedLink } from '@/lib/seo-content';
import { getProjectsForService } from '@/lib/projects';
import { getServiceContent } from '@/lib/service-content';

export const revalidate = 60;

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServiceBySlug(params.slug);
  if (!service) return { title: { absolute: 'Service Not Found | Dream Cyber Security' } };

  // Long-form Markdown content (content/services/<slug>.md) carries hand-written meta tags
  const content = getServiceContent(service.slug);
  const title = content?.metaTitle || seoTitle(service.title);
  const description = content?.metaDescription || seoDescription(service.summary || service.description);
  const url = getCanonicalUrl(`/services/${service.slug}`);
  const image = SERVICE_IMAGES[service.slug];

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      locale: 'en_PK',
      images: image ? [{ url: absoluteUrl(image), width: 1254, height: 1254, alt: service.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [absoluteUrl(image)] : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const [service, settings, courses, posts, allServices] = await Promise.all([
    getServiceBySlug(params.slug),
    getSettings(),
    getCourses(),
    getPosts(),
    getServices(),
  ]);

  if (!service) {
    notFound();
  }

  // Old/alias URLs (e.g. /services/cybersecurity) send a 308 to the one canonical URL
  if (service.slug && service.slug !== params.slug) {
    permanentRedirect(`/services/${service.slug}`);
  }

  const whatsappNum = settings.whatsapp_number || '923165478855';
  const whatsappMsg = `Hello Dream Cyber Security Pakistan, I would like to inquire about ${service.title}.`;

  // Internal links for this topic cluster: academy course, guides and related services
  const links = SERVICE_LINKS[service.slug];
  const related: RelatedLink[] = [];
  getProjectsForService(service.slug).forEach((p) =>
    related.push({ kind: 'project', title: p.title, href: `/portfolio/${p.slug}` })
  );
  if (links?.course) {
    const course = (courses as any[]).find((c) => c.slug === links.course);
    if (course) related.push({ kind: 'course', title: course.title, href: `/courses/${course.slug}` });
  }
  (links?.posts || []).forEach((slug) => {
    const post = (posts as any[]).find((p) => p.slug === slug);
    if (post) related.push({ kind: 'post', title: post.title, href: `/blog/${post.slug}` });
  });
  (links?.services || []).forEach((slug) => {
    const svc = (allServices as any[]).find((s) => s.slug === slug);
    if (svc) related.push({ kind: 'service', title: svc.title, href: `/services/${svc.slug}` });
  });

  const content = getServiceContent(service.slug);
  const descParts = splitDescription(service.description);
  const faqs = content ? content.faqs : descParts.faqs;

  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: content?.h1 || service.title,
            slug: service.slug,
            description: content?.metaDescription || service.summary || service.description,
            serviceType: links?.serviceType,
            image: SERVICE_IMAGES[service.slug],
          }),
          breadcrumbSchema([
            { name: 'Services', path: '/services' },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
          faqSchema(faqs),
        ]}
      />
      <ServiceDetailPageView
        service={{
          title: service.title,
          slug: service.slug,
          summary: service.summary,
          features: service.features,
          benefits: service.benefits,
        }}
        h1={content?.h1 || service.title}
        html={content ? content.html : paragraphsHtml(service.title, descParts.intro.length ? descParts.intro : [service.summary || ''])}
        toc={content ? content.toc : []}
        faqs={faqs}
        related={related}
        options={serviceOptions((allServices as any[]).map((s) => ({ slug: String(s.slug), title: String(s.title) })))}
        whatsappHref={waLink(whatsappNum, whatsappMsg)}
        phone={displayPhone(settings.company_phone, whatsappNum)}
      />
    </>
  );
}
