'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

function extractYoutubeId(urlOrId?: string): string {
  if (!urlOrId) return 'inWWhr5tnEA';
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:embed\/|v=|vi=|youtu\.be\/|\/v\/|watch\?v=)([\w-]{11})/);
  return match ? match[1] : 'inWWhr5tnEA';
}

/**
 * Hook to trigger reveal-on-scroll and count-up on [data-count]
 */
function useHomeScrollReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const observed: HTMLElement[] = [];
    const countRafIds: number[] = [];

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          const parent = target.parentElement;
          if (parent) {
            const siblings = Array.from(parent.children).filter((c) =>
              c.classList.contains('rv')
            );
            const index = siblings.indexOf(target);
            target.style.transitionDelay = `${(index % 6) * 70}ms`;
          }
          target.classList.add('in');
          io.unobserve(target);

          target.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
            if (el.dataset.countDone === '1') return;
            el.dataset.countDone = '1';
            const end = parseFloat(el.dataset.count || '0');
            let textNode =
              el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE
                ? (el.firstChild as Text)
                : null;
            if (!textNode) {
              textNode = document.createTextNode('0');
              el.insertBefore(textNode, el.firstChild);
            }
            const t0 = performance.now();
            const frame = (now: number) => {
              const p = Math.min(1, (now - t0) / 1400);
              textNode!.nodeValue = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
              if (p < 1) {
                countRafIds.push(requestAnimationFrame(frame));
              }
            };
            countRafIds.push(requestAnimationFrame(frame));
          });
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll<HTMLElement>('.rv').forEach((el) => {
      if (el.dataset.rvBound === '1') return;
      el.dataset.rvBound = '1';
      observed.push(el);
      io.observe(el);
    });

    return () => {
      io.disconnect();
      countRafIds.forEach((id) => cancelAnimationFrame(id));
      observed.forEach((el) => {
        delete el.dataset.rvBound;
      });
    };
  }, []);
}

interface HomeWhoWeAreProps {
  settings?: any;
}

export function HomeWhoWeAre({ settings = {} }: HomeWhoWeAreProps) {
  useHomeScrollReveal();
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const videoId = extractYoutubeId(settings.company_intro_video);

  return (
    <section className="section hm panel yellow on-yellow who">
      <div className="wrap panel-inner who-grid">
        <div className="rv">
          <span className="eyebrow" style={{ color: 'var(--navy-900)' }}>
            {/* Who We Are */}
            CYBER SECURITY COMPANY IN LAHORE
          </span>
          <h2 className="title">
            {/* Pioneering cyber resilience &amp; <span className="mark">digital mastery</span> */}
            Cyber security &amp; secure <span className="mark"> engineering, from Lahore</span>
          </h2>
          <p className="lead">
            {/* Founded to deliver international-standard cyber defense, zero-trust architectures and
            software engineering to enterprises across Pakistan and the region — from our
            headquarters in Lahore. */}
            Dream Cyber Security is a Lahore-based team delivering VAPT, SOC monitoring,
            zero-trust security, secure software and AI automation to businesses
            across Pakistan.
          </p>
          <div className="pillars">
            <div className="pillar card">
              <span className="ic">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                </svg>
              </span>
              <div>
                {/* <b>Cyber Defense</b>
                <small>VAPT, SOC &amp; hardening</small> */}
                <b>Cyber Security</b>
                <small>VAPT, SOC &amp; hardening</small>
              </div>
            </div>
            <div className="pillar card">
              <span className="ic">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
                </svg>
              </span>
              <div>
                <b>Secure Engineering</b>
                <small>web, software &amp; cloud</small>
              </div>
            </div>
            <div className="pillar card">
              <span className="ic">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="8" width="16" height="12" rx="3" />
                  <path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2" />
                </svg>
              </span>
              <div>
                <b>AI Automation</b>
                <small>AI Agents &amp; chatbots</small>
              </div>
            </div>
            <div className="pillar card">
              <span className="ic">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10 12 5 2 10l10 5 10-5z" />
                  <path d="M6 12v5c3 2 9 2 12 0v-5" />
                </svg>
              </span>
              <div>
                <b>Skill Academy</b>
                <small>Courses in Lahore</small>
              </div>
            </div>
          </div>
          <div className="actions">
            <Link className="btn btn-blue" href="/about">
              {/* Explore Our Story{' '} */}
              About Our Firm{' '}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
            {' '}
            <Link className="btn btn-navy" href="/team">
              Meet the Team{' '}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
          </div>
        </div>
        <div className="video-wrap rv">
          <div
            className="video"
            id="introVideo"
            onClick={() => setIsPlayingVideo(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsPlayingVideo(true);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Play corporate video"
          >
            {isPlayingVideo ? (
              <iframe
                // src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                src={`https://res.cloudinary.com/qxy9cpgl/video/upload/v1796042672/1st_Export.mp4`}
                title="Dream Cyber Security corporate video"
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            ) : (
              <>
                <Image
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1000&q=80"
                  alt="Dream Cyber Security corporate video"
                  fill
                  sizes="(max-width: 900px) 100vw, 50vw"
                  loading="lazy"
                />
                <span className="play">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4v16l13-8z" />
                  </svg>
                </span>
              </>
            )}
          </div>
          <span className="vchip a">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>{' '}
            Strict NDA &amp; zero-leakage
          </span>
          <span className="vchip b">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>{' '}
            Reply in 2–4 business hours
          </span>
        </div>
      </div>
    </section>
  );
}

interface HomeLowerSectionsProps {
  settings?: any;
  courses?: any[];
  portfolio?: any[];
  posts?: any[];
}

export function HomeLowerSections({
  settings = {},
  courses = [],
  portfolio = [],
  posts = [],
}: HomeLowerSectionsProps) {
  useHomeScrollReveal();

  const whatsappNum = settings.whatsapp_number || '923165478855';

  // Fallback courses matching the 4 in template
  const fallbackCourses = [
    {
      title: 'AI Automation & Agents',
      tag: 'HOT',
      tagClass: 'hot',
      duration: '10 Weeks',
      summary: 'LLM workflows, AI agents and n8n automations for real businesses.',
      slug: 'ai-automation-chatbot-development',
      href: '/courses/ai-automation',
    },
    {
      title: 'Enterprise Web Dev',
      tag: 'CAREER',
      tagClass: 'career',
      duration: '14 Weeks',
      summary: 'Full-stack React, Next.js and APIs with secure coding built in.',
      slug: 'web-design-development',
      href: '/courses/web-development',
    },
    {
      title: 'Video Editing & Design',
      tag: '',
      tagClass: '',
      duration: '8 Weeks',
      summary: 'Premiere Pro, After Effects and 3D for brands and social media.',
      slug: 'video-editing-motion-graphics',
      href: '/courses',
    },
    {
      title: 'Computer Basics & Office',
      tag: '',
      tagClass: '',
      duration: '6 Weeks',
      summary: 'Digital literacy, MS Office and cyber hygiene from zero.',
      slug: 'computer-basics',
      href: '/courses',
    },
  ];

  const displayCourses = courses && courses.length >= 4 ? courses.slice(0, 4) : fallbackCourses;

  // Solution showcases (pages under /portfolio/<slug>, content in content/projects)
  const fallbackWorks = [
    {
      badge: "Web Development",
      label: "Solution showcase · Lahore",
      title: "Business Website That Ranks on Google",
      description: "A fast, secure, SEO-ready company website that loads quickly on mobile and turns visitors into calls and WhatsApp enquiries.",
      image: "/images/services/web-design-development.webp",
      href: "/portfolio/business-website-development-lahore",
    },
    {
      badge: "Video Editing",
      label: "Solution showcase · Pakistan",
      title: "YouTube Videos & Reels with Urdu Captions",
      description: "YouTube videos, Reels, TikToks and ads with motion graphics, clean audio and Urdu and English captions.",
      image: "/images/services/video-editing-motion-graphics.webp",
      href: "/portfolio/youtube-reels-video-editing-urdu-captions",
    },
    {
      badge: "Graphic Design",
      label: "Solution showcase · Lahore",
      title: "Brand Identity Kit: Logo, Colours & Templates",
      description: "Logo concepts, colour palette, fonts, brand guidelines, stationery and social templates, with full source files.",
      image: "/images/services/graphic-design-branding.webp",
      href: "/portfolio/brand-identity-logo-design-lahore",
    },
    {
      badge: "AI Automation",
      label: "Solution showcase · Pakistan",
      title: "WhatsApp AI Chatbot in Urdu & English",
      description: "A WhatsApp AI assistant that answers customers 24/7, qualifies leads, books appointments and hands over to your team.",
      image: "/images/services/ai-automation-chatbot-development.webp",
      href: "/portfolio/whatsapp-ai-chatbot-urdu-english-pakistan",
    },
  ];

  // Fallback posts matching the 2 in template
  const fallbackPosts = [
    {
      category: 'Cybersecurity Tips',
      title: 'Top 5 Cybersecurity Essentials Every Business Must Implement in 2026',
      summary:
        'The critical controls and organisational hygiene that defend against ransomware and data exfiltration.',
      href: '/blog',
    },
    {
      category: 'Company News',
      title: 'Dream Cyber Security Expands Operations Across Pakistan',
      summary:
        'Expanding our enterprise cyber defense and technology consulting for growing Pakistani businesses.',
      href: '/blog',
    },
  ];

  const displayPosts =
    posts && posts.length > 0
      ? posts.slice(0, 2).map((p: any) => ({
        category: p.category || 'Threat Advisory',
        title: p.title,
        summary:
          p.excerpt ||
          p.meta_description ||
          'The critical controls and organisational hygiene that defend against modern cyber threats.',
        href: p.slug ? `/blog/${p.slug}` : '/blog',
      }))
      : fallbackPosts;

  return (
    <>
      {/* 4. HOW WE DELIVER */}
      <section className="section hm panel light">
        <div className="wrap panel-inner">
          <div className="center rv" style={{ marginBottom: '36px' }}>
            {/* <span className="eyebrow">How We Deliver</span> */}
            <span className="eyebrow">OUR CYBER SECURITY PROCESS</span>
            <h2 className="title">
              From first call to <span className="mark">secure launch</span>
            </h2>
            <p className="lead">
              {/* Whichever service you choose, every engagement follows the same security-first process. */}
              Whether it is a penetration test or a new website, every Dream Cyber Security project follows the same four steps.
            </p>
          </div>
          <div className="proc">
            <ol className="steps">
              <li className="step rv">
                <span className="n" aria-hidden="true">01</span>
                <span className="ic gold">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m21 21-5-5" />
                  </svg>
                </span>
                <h3>Discover &amp; Assess</h3>
                {/* <p>We audit your goals, systems and risk exposure to define a clear, measurable scope.</p> */}
                <p>We review your goals, systems and security risks, then agree a clear, measurable scope.</p>
              </li>
              <li className="step rv">
                <span className="n" aria-hidden="true">02</span>
                <span className="ic gold">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.6 7.6" />
                  </svg>
                </span>
                <h3>Architect</h3>
                <p>Zero-trust architecture, UX and security controls designed and approved first.</p>
              </li>
              <li className="step rv">
                <span className="n" aria-hidden="true">03</span>
                <span className="ic gold">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <h3>Build &amp; Harden</h3>
                <p>Agile sprints with peer review, vulnerability testing and secure coding.</p>
              </li>
              <li className="step rv">
                <span className="n" aria-hidden="true">04</span>
                <span className="ic gold">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z" />
                  </svg>
                </span>
                <h3>Launch &amp; Defend</h3>
                <p>Deployment, monitoring and support so you stay fast, stable and protected.</p>
              </li>
            </ol>
            <div className="pkg rv" role="region" aria-label="Business Startup Package">
              <span className="lbl">✦ All-in-one solution</span>
              <h3>Business Startup Package</h3>
              <p>
                {/* A complete launch suite for ambitious startups — branding, logo, website, socials and
                a promo video, secured from day one. */}
                A complete launch kit for new businesses: logo, website, SEO, a security audit and
                a promo video, secured from day one.
              </p>
              <div className="chips">
                <span>Branding</span>
                <span>Website</span>
                <span>SEO</span>
                <span>Security</span>
                <span>Promo Video</span>
              </div>
              <Link className="btn btn-gold" href="/contact?type=quote&service=startup-package">
                Get the Startup Package{' '}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DELIVERED WORK */}
      <section className="section hm panel light">
        <div className="wrap panel-inner">
          <div className="head rv">
            <div>
              {/* <span className="eyebrow">Delivered Work</span> */}
              <span className="eyebrow">OUR PORTFOLIO</span>
              <h2 className="title">
                {/* Proof, not <span className="mark">promises</span> */}
                Sample work, <span className="mark">built securely</span>
              </h2>
              {/* <p className="lead">The same services, delivered for real enterprise clients.</p> */}
              <p className="lead">Typical projects we deliver for Pakistani businesses, with scope, timelines and pricing.</p>
            </div>
            <Link className="btn btn-navy" href="/portfolio">
              View Our Portfolio{' '}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
          </div>
          <div className="works">
            {fallbackWorks.map((work) => (
              <Link key={work.href} href={work.href} className="work rv">
                <div className="work-media has-photo">
                  <Image
                    src={work.image}
                    alt={work.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"
                    loading="lazy"
                  />
                  <span className="badge">{work.badge}</span>
                </div>
                <div className="work-body">
                  <small>{work.label}</small>
                  <h3>{work.title}</h3>
                  <p>{work.description}</p>
                  <span className="ok">
                    View scope &amp; pricing
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. ACADEMY */}
      <section className="section hm panel yellow on-yellow">
        <div className="wrap panel-inner">
          <div className="head rv">
            <div>
              <span className="eyebrow" style={{ color: 'var(--navy-900)' }}>
                {/* DCS Skill Academy */}
                SKILL ACADEMY IN LAHORE
              </span>
              <h2 className="title">
                Learn the skills <span className="mark">we use on client work</span>
              </h2>
              <p className="lead">
                {/* Practical, mentor-led programs taught by the engineers who deliver our services. */}
                Practical, mentor-led courses at our Lahore campus, taught by the engineers who deliver our services.
              </p>
            </div>
            <Link className="btn btn-navy" href="/courses">
              View All Courses{' '}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
          </div>
          <div className="courses">
            {displayCourses.map((c: any, idx) => {
              const courseTitle = c.title || '';
              const courseDur = c.duration || '8 Weeks';
              const courseDesc =
                c.summary || c.overview || 'Practical technical training with real enterprise labs.';
              const courseSlug = c.slug || '';
              const isHot = idx === 0 || c.tag === 'HOT';
              const isCareer = idx === 1 || c.tag === 'CAREER';

              return (
                <article key={idx} className="course rv">
                  <div className="course-top">
                    <span className="ic">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {idx === 0 && (
                          <>
                            <rect x="4" y="8" width="16" height="12" rx="3" />
                            <path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2" />
                          </>
                        )}
                        {idx === 1 && (
                          <>
                            <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
                          </>
                        )}
                        {idx === 2 && (
                          <>
                            <rect x="2" y="6" width="14" height="12" rx="2" />
                            <path d="m16 10 6-3v10l-6-3" />
                          </>
                        )}
                        {idx >= 3 && (
                          <>
                            <rect x="2" y="4" width="20" height="13" rx="2" />
                            <path d="M8 21h8M12 17v4" />
                          </>
                        )}
                      </svg>
                    </span>
                    <span className="dur">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>{' '}
                      {courseDur}
                    </span>
                  </div>
                  <h3>
                    {courseTitle}{' '}
                    {isHot && <em className="hot">HOT</em>}
                    {isCareer && <em className="career">CAREER</em>}
                  </h3>
                  <p>{courseDesc}</p>
                  <div className="course-act">
                    <Link className="link" href={courseSlug ? `/courses/${courseSlug}` : '/courses'}>
                      Syllabus{' '}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </Link>
                    <Link
                      className="btn btn-blue sm"
                      href={`/contact?type=admission&course=${encodeURIComponent(courseSlug || courseTitle)}`}
                    >
                      Contact for Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="guarantee rv">
            <span className="ic gold">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="6" />
                <path d="M15.5 13 17 22l-5-3-5 3 1.5-9" />
              </svg>
            </span>
            <div>
              <b>Learn &amp; Earn Guarantee</b>
              <span>
                Hands-on corporate labs, certified mentors, a verified diploma and direct internship
                access.
              </span>
            </div>
            <a
              className="btn btn-wa sm"
              href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
                'Assalam o Alaikum, I want details about the next Academy batch.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
              </svg>{' '}
              Ask about next batch
            </a>
          </div>
        </div>
      </section>

      {/* 7. WHY PARTNER WITH US */}
      <section className="section hm panel light">
        <div className="wrap panel-inner">
          <div className="why rv">
            <div>
              {/* <span className="eyebrow">Why Partner With Us</span> */}
              <span className="eyebrow">WHY CHOOSE OUR SECURITY TEAM</span>
              <h2 className="title">
                Built on trust, precision &amp; <span>security</span>
              </h2>
              <ul>
                <li>
                  <span className="ic">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <div>
                    <b>Confidentiality first</b>
                    {/* <span>Strict NDAs, encrypted communications and zero-leakage protocols.</span> */}
                    <span>Strict NDAs and encrypted communication on every engagement.</span>
                  </div>
                </li>
                <li>
                  <span className="ic">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                    </svg>
                  </span>
                  <div>
                    <b>Zero-trust by default</b>
                    {/* <span>Every platform and automation is built with hardened defensive controls.</span> */}
                    <span>We build with zero-trust access and hardened controls from day one.</span>
                  </div>
                </li>
                <li>
                  <span className="ic">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
                    </svg>
                  </span>
                  <div>
                    <b>Engineering rigor</b>
                    {/* <span>Multi-stage peer testing and vulnerability analysis on every release.</span> */}
                    <span>Every release goes through peer review and vulnerability testing.</span>
                  </div>
                </li>
                <li>
                  <span className="ic">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
                    </svg>
                  </span>
                  <div>
                    <b>Direct access to engineers</b>
                    {/* <span>Immediate escalation channels and transparent progress reports.</span> */}
                    <span>Talk to the engineers doing the work, with clear progress reports.</span>
                  </div>
                </li>
              </ul>
            </div>
            <div className="wstats">
              <div>
                <b data-count="250">
                  0<em>+</em>
                </b>
                <span>Projects Delivered</span>
              </div>
              <div>
                <b data-count="180">
                  0<em>+</em>
                </b>
                <span>Clients Served</span>
              </div>
              <div>
                <b data-count="35">
                  0<em>+</em>
                </b>
                <span>Engineers &amp; Specialists</span>
              </div>
              <div>
                <b>2–4h</b>
                <span>Reply Time (Business Hours)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. THREAT ADVISORIES & FAQ */}
      <section className="section hm panel light">
        <div className="wrap panel-inner ins">
          <div className="rv">
            <div className="head">
              <div>
                {/* <span className="eyebrow">Threat Advisories &amp; News</span> */}
                <span className="eyebrow">CYBER SECURITY INSIGHTS</span>
                <h2 className="title">
                  Latest security <span className="mark">insights</span>
                </h2>
              </div>
              <Link className="link" href="/blog">
                All articles{' '}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
            </div>
            <div className="list">
              {displayPosts.map((post, idx) => (
                <Link key={idx} className="post" href={post.href}>
                  <span className="ic">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8z" />
                    </svg>
                  </span>
                  <div>
                    <small>{post.category}</small>
                    <h3>{post.title}</h3>
                    <p>{post.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rv">
            <div className="head">
              <div>
                <span className="eyebrow">Knowledgebase</span>
                <h2 className="title">
                  Quick <span className="mark">answers</span>
                </h2>
              </div>
              <Link className="link" href="/faq">
                All FAQs{' '}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
            </div>
            <div className="list">
              <details className="faq" open>
                <summary>
                  How quickly can your team respond?<i>+</i>
                </summary>
                <p>
                  Our team reviews every inquiry within 2–4 business hours. Urgent matters can go
                  through WhatsApp for faster help.
                </p>
              </details>
              <details className="faq">
                <summary>
                  What cybersecurity services do you provide?<i>+</i>
                </summary>
                <p>
                  VAPT, zero-trust hardening, ISO 27001 readiness, incident response and continuous
                  security audits for enterprises.
                </p>
              </details>
              <details className="faq">
                <summary>
                  Can we enroll in courses online?<i>+</i>
                </summary>
                <p>
                  The Academy section is for information only. For schedules or corporate training use
                  &ldquo;Contact for Details&rdquo; or WhatsApp.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CTA */}
      <section className="section hm panel light">
        <div className="wrap panel-inner">
          <div className="hm-cta on-yellow rv">
            <span className="lbl">Get in touch</span>
            <h2 className="title">
              Ready to fortify your enterprise &amp; <span className="mark">innovate with AI?</span>
            </h2>
            <p className="lead">
              Book a confidential cybersecurity evaluation, request a project proposal, or ask about
              the next Academy batch — our Lahore team replies within 2–4 business hours.
            </p>
            <div className="actions">
              <Link className="btn btn-blue" href="/contact?type=security_audit">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                </svg>{' '}
                Schedule Security Audit
              </Link>
              <Link className="btn btn-navy" href="/contact?type=quote">
                Request a Proposal{' '}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
              <a
                className="btn btn-wa"
                href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
                  'Hello Dream Cyber Security Pakistan, I would like to get in touch.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
                </svg>{' '}
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
