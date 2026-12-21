import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Clock, Wallet, MapPin, CheckCircle2, Layers } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import JsonLd from '@/components/JsonLd';
import { getProjects, getProjectBySlug } from '@/lib/projects';
import { getCourses, getPosts, getServices, getSettings } from '@/lib/data';
import {
  getCanonicalUrl,
  absoluteUrl,
  seoTitle,
  seoDescription,
  breadcrumbSchema,
  faqSchema,
  BUSINESS,
  BUSINESS_ID,
  ORG_ID,
} from '@/lib/seo';

export const revalidate = 3600;
export const dynamicParams = false;

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProjectBySlug(params.slug);
  if (!project) return { title: { absolute: 'Project Not Found | Dream Cyber Security' } };

  const title = seoTitle(project.metaTitle);
  const description = seoDescription(project.metaDescription);
  const url = getCanonicalUrl(`/portfolio/${project.slug}`);
  const image = project.image ? absoluteUrl(project.image) : undefined;

  return {
    title: { absolute: title },
    description,
    keywords: project.keywords.join(', '),
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      locale: 'en_PK',
      modifiedTime: project.updated,
      images: image ? [{ url: image, width: 1254, height: 1254, alt: project.title }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

const formatPkr = (n: number) => `PKR ${n.toLocaleString('en-US')}`;

export default async function ProjectPage({ params }: Props) {
  const project = getProjectBySlug(params.slug);
  if (!project) notFound();

  const [services, courses, posts, settings] = await Promise.all([
    getServices().catch(() => []),
    getCourses().catch(() => []),
    getPosts().catch(() => []),
    getSettings().catch(() => ({} as Record<string, string>)),
  ]);

  const service = (services as any[]).find((s) => s.slug === project.service);
  const course = (courses as any[]).find((c) => c.slug === project.course);
  const relatedPosts = project.posts
    .map((slug) => (posts as any[]).find((p) => p.slug === slug))
    .filter(Boolean) as any[];
  const otherProjects = getProjects().filter((p) => p.slug !== project.slug).slice(0, 3);

  const url = getCanonicalUrl(`/portfolio/${project.slug}`);
  const serviceUrl = getCanonicalUrl(`/services/${project.service}`);
  const whatsapp = String(settings.whatsapp_number || '923165478855').replace(/\D/g, '');
  const waText = encodeURIComponent(
    `Hello Dream Cyber Security, I am interested in a project like "${project.title}".`
  );

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: project.title,
      description: seoDescription(project.metaDescription, 300),
      inLanguage: 'en-PK',
      dateModified: project.updated,
      isPartOf: { '@id': `${getCanonicalUrl('/')}#website` },
      publisher: { '@id': ORG_ID },
      primaryImageOfPage: project.image ? absoluteUrl(project.image) : undefined,
      about: { '@id': `${url}#service` },
      keywords: project.keywords.join(', '),
      wordCount: project.wordCount,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: project.title,
      serviceType: service?.title || project.category,
      description: seoDescription(project.summary, 300),
      url,
      image: project.image ? absoluteUrl(project.image) : undefined,
      provider: { '@id': BUSINESS_ID },
      isRelatedTo: { '@type': 'Service', '@id': `${serviceUrl}#service`, url: serviceUrl },
      areaServed: [
        { '@type': 'Country', name: 'Pakistan' },
        ...(project.cities.length ? project.cities : BUSINESS.areaServed).map((city) => ({ '@type': 'City', name: city })),
      ],
      audience: project.industries.length
        ? { '@type': 'BusinessAudience', audienceType: project.industries.join(', ') }
        : undefined,
      hasOfferCatalog: project.deliverables.length
        ? {
            '@type': 'OfferCatalog',
            name: `${project.category} deliverables`,
            itemListElement: project.deliverables.map((d) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: d },
            })),
          }
        : undefined,
      offers: project.priceFrom
        ? {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: project.priceFrom,
            priceSpecification: {
              '@type': 'PriceSpecification',
              minPrice: project.priceFrom,
              priceCurrency: 'PKR',
            },
            description: project.priceNote,
            url,
          }
        : undefined,
    },
    breadcrumbSchema([
      { name: 'Portfolio', path: '/portfolio' },
      { name: project.title, path: `/portfolio/${project.slug}` },
    ]),
    faqSchema(project.faqs),
  ];

  return (
    <div className="dcs-project">
      <JsonLd data={schemas} />

      {/* ---------------- Hero ---------------- */}
      <section className="dcs-project-hero">
        <div className="container dcs-project-hero-grid">
          <div className="dcs-project-hero-copy">
            <nav className="dcs-project-crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/portfolio">Portfolio</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{project.category}</span>
            </nav>

            <span className="dcs-project-badge">Solution showcase · {project.category}</span>
            <h1>{project.title}</h1>
            <p className="dcs-project-lead">{project.summary}</p>

            <ul className="dcs-project-facts">
              {project.timeline && (
                <li>
                  <Clock size={18} aria-hidden="true" />
                  <span>
                    <small>Typical timeline</small>
                    {project.timeline}
                  </span>
                </li>
              )}
              <li>
                <Wallet size={18} aria-hidden="true" />
                <span>
                  <small>Investment</small>
                  {project.priceFrom ? `From ${formatPkr(project.priceFrom)}` : 'Written quote after a short call'}
                </span>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>
                  <small>Delivered from</small>
                  Gulberg II, Lahore · all Pakistan
                </span>
              </li>
            </ul>

            <div className="dcs-project-actions">
              <Link
                href={`/contact?inquiry_type=quote&target=${encodeURIComponent(project.title)}`}
                className="dcs-project-btn-primary"
              >
                Get a quote for this project <ArrowUpRight size={17} />
              </Link>
              <a
                href={`https://wa.me/${whatsapp}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="dcs-project-btn-secondary"
              >
                <FaWhatsapp size={18} /> WhatsApp us
              </a>
            </div>
          </div>

          {project.image && (
            <div className="dcs-project-hero-media">
              <Image
                src={project.image}
                alt={`${project.title} by Dream Cyber Security, Lahore`}
                width={1254}
                height={1254}
                priority
                sizes="(max-width: 960px) 90vw, 480px"
              />
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Body ---------------- */}
      <section className="dcs-project-body">
        <div className="container dcs-project-body-grid">
          <article className="dcs-project-article">
            <p className="dcs-project-note">
              This page describes a typical {project.category.toLowerCase()} project and how our team scopes, builds and
              launches it. It is an example scope, not a specific client case study; client work is shared on request
              under NDA.
            </p>

            {project.toc.length > 2 && (
              <nav className="dcs-project-toc" aria-label="On this page">
                <strong>On this page</strong>
                <ol>
                  {project.toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`}>{t.text}</a>
                    </li>
                  ))}
                  {project.faqs.length > 0 && (
                    <li>
                      <a href="#faq">Frequently asked questions</a>
                    </li>
                  )}
                </ol>
              </nav>
            )}

            <div className="dcs-project-prose" dangerouslySetInnerHTML={{ __html: project.html }} />

            {project.faqs.length > 0 && (
              <section className="dcs-project-faq" id="faq" aria-labelledby="faq-title">
                <h2 id="faq-title">Frequently asked questions</h2>
                {project.faqs.map((f, i) => (
                  <details key={f.question} open={i === 0}>
                    <summary>
                      <h3>{f.question}</h3>
                    </summary>
                    <p>{f.answer}</p>
                  </details>
                ))}
              </section>
            )}
          </article>

          <aside className="dcs-project-aside" aria-label="Project at a glance">
            <div className="dcs-project-card">
              <h2>
                <Layers size={18} aria-hidden="true" /> What&apos;s delivered
              </h2>
              <ul className="dcs-project-checks">
                {project.deliverables.map((d) => (
                  <li key={d}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            {project.stack.length > 0 && (
              <div className="dcs-project-card">
                <h2>Tools and platforms</h2>
                <ul className="dcs-project-chips">
                  {project.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {project.industries.length > 0 && (
              <div className="dcs-project-card">
                <h2>Who it suits</h2>
                <ul className="dcs-project-chips is-light">
                  {project.industries.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="dcs-project-card is-navy">
              <h2>Related links</h2>
              <ul className="dcs-project-links">
                {service && (
                  <li>
                    <Link href={`/services/${service.slug}`}>
                      <small>Service</small>
                      {service.title}
                    </Link>
                  </li>
                )}
                {course && (
                  <li>
                    <Link href={`/courses/${course.slug}`}>
                      <small>Learn it at DCS Academy</small>
                      {course.title}
                    </Link>
                  </li>
                )}
                {relatedPosts.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`}>
                      <small>Guide</small>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {project.cities.length > 0 && (
                <p className="dcs-project-cities">Serving {project.cities.join(', ')} and all of Pakistan.</p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* ---------------- More showcases ---------------- */}
      {otherProjects.length > 0 && (
        <section className="dcs-project-more" aria-labelledby="more-title">
          <div className="container">
            <h2 id="more-title">More solution showcases</h2>
            <ul className="dcs-project-grid">
              {otherProjects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/portfolio/${p.slug}`} className="dcs-project-tile">
                    {p.image && (
                      <Image src={p.image} alt="" width={400} height={400} sizes="(max-width: 700px) 90vw, 360px" />
                    )}
                    <span className="dcs-project-tile-cat">{p.category}</span>
                    <strong>{p.title}</strong>
                    <span className="dcs-project-tile-more">
                      Read the scope <ArrowUpRight size={15} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
