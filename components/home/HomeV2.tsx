import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Award,
  Clock,
  Code2,
  Compass,
  Layers,
  Lock,
  Rocket,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { SERVICE_IMAGES } from '@/lib/services';
import { faqSchema } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import HomeReveal from './HomeReveal';
import IntroVideo from './IntroVideo';
import { existsSync } from 'fs';
import path from 'path';
import ServicesRail from './ServicesRail';

const INTRO_MP4 = '/videos/dcs-intro.mp4';
const hasIntroMp4 = existsSync(path.join(process.cwd(), 'public', INTRO_MP4));

interface HomeV2Props {
  services: Array<{ title: string; slug: string; summary: string }>;
  courses: Array<{ title: string; slug: string; duration: string; summary: string; overview: string; tag: string }>;
  posts: Array<{ title: string; slug: string; category: string; excerpt: string; meta_description: string; image?: string }>;
  whatsappNumber: string;
}

const shortTitle = (t: string) => t.split(/\s\|\s|:\s/)[0].trim();

const FALLBACK_COURSES = [
  { title: 'AI Automation & Agents', slug: 'ai-automation', duration: '2 Months', summary: 'n8n workflows, AI agents and chatbots for real businesses.' },
  { title: 'Full Stack Web Development', slug: 'web-development', duration: '3 Months', summary: 'MongoDB, Express, React and Node.js with real projects.' },
  { title: 'Video Editing with AI', slug: 'video-editing-graphic-design', duration: '2 Months', summary: 'Premiere Pro, After Effects and AI tools for brands and social media.' },
  { title: 'Computer Basics & Office', slug: 'computer-basics', duration: '1 Month', summary: 'Digital literacy, MS Office and cyber hygiene from zero.' },
];

const CAPABILITIES = [
  'VAPT & Penetration Testing',
  'SOC Monitoring',
  'Zero-Trust Security',
  'ISO 27001 Readiness',
  'Incident Response',
  'Secure Software',
  'AI Automation',
  'Cloud & DevOps',
];

const PILLARS = [
  { title: 'Cyber Security', text: 'VAPT, SOC & hardening' },
  { title: 'Secure Engineering', text: 'web, software & cloud' },
  { title: 'AI Automation', text: 'AI Agents & chatbots' },
  { title: 'Skill Academy', text: 'Courses in Lahore' },
];

const WORKS = [
  {
    badge: 'Web Development',
    label: 'Solution showcase · Lahore',
    title: 'Business Website That Ranks on Google',
    description: 'A fast, secure, SEO-ready company website that loads quickly on mobile and turns visitors into calls and WhatsApp enquiries.',
    image: '/images/services/web-design-development.webp',
    href: '/portfolio/business-website-development-lahore',
  },
  {
    badge: 'Video Editing',
    label: 'Solution showcase · Pakistan',
    title: 'YouTube Videos & Reels with Urdu Captions',
    description: 'YouTube videos, Reels, TikToks and ads with motion graphics, clean audio and Urdu and English captions.',
    image: '/images/services/video-editing-motion-graphics.webp',
    href: '/portfolio/youtube-reels-video-editing-urdu-captions',
  },
  {
    badge: 'Graphic Design',
    label: 'Solution showcase · Lahore',
    title: 'Brand Identity Kit: Logo, Colours & Templates',
    description: 'Logo concepts, colour palette, fonts, brand guidelines, stationery and social templates, with full source files.',
    image: '/images/services/graphic-design-branding.webp',
    href: '/portfolio/brand-identity-logo-design-lahore',
  },
  {
    badge: 'AI Automation',
    label: 'Solution showcase · Pakistan',
    title: 'WhatsApp AI Chatbot in Urdu & English',
    description: 'A WhatsApp AI assistant that answers customers 24/7, qualifies leads, books appointments and hands over to your team.',
    image: '/images/services/ai-automation-chatbot-development.webp',
    href: '/portfolio/whatsapp-ai-chatbot-urdu-english-pakistan',
  },
];

const STEPS = [
  { icon: Compass, title: 'Discover & Assess', text: 'We review your goals, systems and security risks, then agree a clear, measurable scope.' },
  { icon: Layers, title: 'Architect', text: 'Zero-trust architecture, UX and security controls designed and approved first.' },
  { icon: ShieldCheck, title: 'Build & Harden', text: 'Agile sprints with peer review, vulnerability testing and secure coding.' },
  { icon: Rocket, title: 'Launch & Defend', text: 'Deployment, monitoring and support so you stay fast, stable and protected.' },
];

const WHY = [
  { icon: Lock, title: 'Confidentiality first', text: 'Strict NDAs and encrypted communication on every engagement.' },
  { icon: ShieldCheck, title: 'Zero-trust by default', text: 'We build with zero-trust access and hardened controls from day one.' },
  { icon: Code2, title: 'Engineering rigor', text: 'Every release goes through peer review and vulnerability testing.' },
  { icon: UserCheck, title: 'Direct access to engineers', text: 'Talk to the engineers doing the work, with clear progress reports.' },
];

const STATS = [
  { value: '250', suffix: '+', label: 'Projects Delivered' },
  { value: '180', suffix: '+', label: 'Clients Served' },
  { value: '35', suffix: '+', label: 'Engineers & Specialists' },
  { value: '2–4', suffix: 'h', label: 'Reply Time (Business Hours)' },
];

const FAQS = [
  {
    q: 'Where is Dream Cyber Security located in Lahore?',
    a: 'Our office is at Central Tower I, 90-B Hali Road, Block B, Gulberg II, Lahore-54660. We work with businesses across Lahore and the rest of Pakistan, on site or remotely.',
  },
  {
    q: 'What cyber security services do you offer in Lahore?',
    a: 'We offer VAPT and penetration testing, SOC monitoring, zero-trust hardening, ISO 27001 readiness, incident response and regular security audits for businesses in Lahore and across Pakistan.',
  },
  {
    q: 'What is VAPT and does my business need it?',
    a: 'VAPT (Vulnerability Assessment and Penetration Testing) finds weaknesses in your website, apps, servers and network before attackers do. It is worth doing before a launch, after major changes, and when clients or compliance require proof of security.',
  },
  {
    q: 'Do you sign an NDA before a penetration test?',
    a: 'Yes. Every engagement starts with a signed NDA and uses encrypted communication. After you fix the reported issues, we retest them free of charge.',
  },
  {
    q: 'Do you build websites, e-commerce stores and software in Lahore?',
    a: 'Yes. Our Lahore team builds business websites, Shopify, WooCommerce and custom e-commerce stores with JazzCash and Easypaisa, custom software, and cloud and DevOps setups, with security built in from day one.',
  },
  {
    q: 'Can you build a WhatsApp AI chatbot in Urdu and English?',
    a: 'Yes. We build WhatsApp AI chatbots and n8n automations that answer customers 24/7 in Urdu and English, qualify leads, book appointments and hand over to your team.',
  },
  {
    q: 'Do you offer SEO and digital marketing in Lahore?',
    a: 'Yes. We provide SEO and local SEO, Google Business Profile optimisation, social media management, graphic design and video editing for businesses in Lahore and across Pakistan.',
  },
  {
    q: 'How quickly can your team respond?',
    a: 'Our team reviews every inquiry within 2–4 business hours. Urgent matters can go through WhatsApp for faster help.',
  },
  {
    q: 'Which IT courses do you offer at your Lahore campus?',
    a: 'DCS Academy in Lahore teaches cyber security (ethical hacking and SOC), AI automation, full stack web development (MERN), video editing with AI, graphic design, digital marketing and basic computer skills. Fees and schedules are listed on each course page.',
  },
  {
    q: 'Can I take classes online, and how do I enroll?',
    a: 'Classes run on Tuesday, Thursday and Saturday, on site at our Lahore campus or online. To enroll or ask about the next batch, use “Contact for Details” on a course or message us on WhatsApp.',
  },
];

const POST_FALLBACK_IMAGES = [
  '/images/services/cybersecurity-services.webp',
  '/images/services/web-design-development.webp',
  '/images/services/digital-marketing-seo.webp',
];

function Head({
  eyebrow,
  id,
  children,
  lead,
  dark,
}: {
  eyebrow: string;
  id?: string;
  children: React.ReactNode;
  lead?: string;
  dark?: boolean;
}) {
  return (
    <div className={`hx-head${dark ? ' hx-head-dark' : ''}`} data-rv>
      <span className="hx-eyebrow">{eyebrow}</span>
      <h2 id={id} className="hx-h">
        {children}
      </h2>
      {lead && <p className="hx-lead">{lead}</p>}
    </div>
  );
}

const rv = (ms: number) => ({ ['--rv-d' as string]: `${ms}ms` });

export default function HomeV2({ services, courses, posts, whatsappNumber }: HomeV2Props) {
  const wa = whatsappNumber || '923165478855';
  const waLink = (msg: string) => `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;

  const rail = [...services]
    .sort((a, b) => (a.slug === 'cybersecurity-services' ? -1 : b.slug === 'cybersecurity-services' ? 1 : 0))
    .map((x) => ({
      title: shortTitle(x.title),
      slug: x.slug,
      summary: x.summary,
      image: SERVICE_IMAGES[x.slug],
    }));

  const academy = (courses.length >= 4 ? courses.slice(0, 4) : FALLBACK_COURSES).map((c: any) => ({
    title: c.title,
    slug: c.slug,
    duration: c.duration || '8 Weeks',
    text: c.summary || c.overview || 'Practical technical training with real enterprise labs.',
  }));

  const articles = posts.slice(0, 3).map((p, i) => ({
    category: p.category || 'Insights',
    title: p.title,
    summary: p.excerpt || p.meta_description || '',
    href: p.slug ? `/blog/${p.slug}` : '/blog',
    image: p.image || POST_FALLBACK_IMAGES[i % POST_FALLBACK_IMAGES.length],
  }));

  return (
    <div className="hx">
      <HomeReveal />
      <JsonLd data={faqSchema(FAQS.map((f) => ({ question: f.q, answer: f.a })))} />

      {/* ============ WHO WE ARE ============ */}
      <section className="hx-section" aria-labelledby="hx-who-title">
        <div className="hx-wrap">
          <Head
            eyebrow="Cyber security company in Lahore"
            id="hx-who-title"
            lead="Dream Cyber Security is a Lahore-based team delivering VAPT, SOC monitoring, zero-trust security, secure software and AI automation to businesses across Pakistan."
          >
            Cyber Security &amp; <b>Secure Engineering,</b> From Lahore
          </Head>

          <div className="hx-who">
            <div className="hx-who-video" data-rv>
              <IntroVideo src={hasIntroMp4 ? INTRO_MP4 : undefined} />
            </div>

            <div className="hx-who-card" data-rv style={rv(120)}>
              <ol className="hx-pillars">
                {PILLARS.map((p, i) => (
                  <li key={p.title}>
                    <span className="hx-pillar-num">0{i + 1}</span>
                    <span>
                      <b>{p.title}</b>
                      <small>{p.text}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="hx-chips">
                <span>
                  <Lock size={14} /> Strict NDA &amp; zero-leakage
                </span>
                <span>
                  <Clock size={14} /> Reply in 2–4 business hours
                </span>
              </div>
              <div className="hx-actions">
                <Link className="hx-btn hx-btn-gold" href="/about">
                  About Our Firm <ArrowUpRight size={16} />
                </Link>
                <Link className="hx-btn hx-btn-line" href="/team">
                  Meet the Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SERVICES (dark) ============ */}
      <section className="hx-section hx-dark" id="services" aria-labelledby="hx-svc-title">
        <div className="hx-wrap">
          <Head
            dark
            eyebrow="Dream Cyber Security"
            id="hx-svc-title"
            lead="Select a capability to explore how we secure, automate, and scale modern enterprises."
          >
            Our <b>Services</b>
          </Head>
        </div>

        <div className="hx-rail-outer" data-rv style={rv(100)}>
          <ServicesRail services={rail} />
        </div>

        <div className="hx-wrap">
          <div className="hx-center" data-rv>
            <Link className="hx-btn hx-btn-white" href="/services">
              View All Services <ArrowUpRight size={16} />
            </Link>
          </div>

          <ul className="hx-caps" aria-label="Core capabilities">
            {CAPABILITIES.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ PROCESS ============ */}
      <section className="hx-section" aria-labelledby="hx-proc-title">
        <div className="hx-wrap">
          <Head
            eyebrow="Our cyber security process"
            id="hx-proc-title"
            lead="Whether it is a penetration test or a new website, every Dream Cyber Security project follows the same four steps."
          >
            From First Call to <b>Secure Launch</b>
          </Head>

          <ol className="hx-features hx-features-4">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="hx-feature" data-rv style={rv(i * 80)}>
                  <span className="hx-feature-ic">
                    <Icon size={22} strokeWidth={1.7} />
                  </span>
                  <span className="hx-feature-step">Step 0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="hx-panel" data-rv role="region" aria-label="Business Startup Package">
            <div className="hx-panel-copy">
              <span className="hx-eyebrow">✦ All-in-one solution</span>
              <h3 className="hx-h hx-h-sm">
                Business <b>Startup Package</b>
              </h3>
              <p>
                A complete launch kit for new businesses: logo, website, SEO, a security audit and a promo video,
                secured from day one.
              </p>
              <ul className="hx-tags">
                {['Branding', 'Website', 'SEO', 'Security', 'Promo Video'].map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <Link className="hx-btn hx-btn-ink" href="/contact?type=quote&service=startup-package">
                Get the Startup Package <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="hx-panel-media">
              <Image
                src="/images/business-startup-package.webp"
                alt="Business Startup Package by Dream Cyber Security: branding, website, SEO, security and promo video"
                fill
                sizes="(max-width: 900px) 100vw, 46vw"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ SAMPLE WORK ============ */}
      <section className="hx-section hx-tight-top" aria-labelledby="hx-work-title">
        <div className="hx-wrap">
          <Head
            eyebrow="Our portfolio"
            id="hx-work-title"
            lead="Typical projects we deliver for Pakistani businesses, with scope, timelines and pricing."
          >
            Sample Work, <b>Built Securely</b>
          </Head>

          <div className="hx-works">
            {WORKS.map((w, i) => (
              <Link key={w.href} href={w.href} className="hx-work" data-rv style={rv((i % 2) * 90)}>
                <span className="hx-work-media">
                  <Image src={w.image} alt={w.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 300px" loading="lazy" />
                  <span className="hx-work-badge">{w.badge}</span>
                </span>
                <h3>{w.title}</h3>
                <span className="hx-work-label">{w.label}</span>
                <p>{w.description}</p>
                <span className="hx-work-more">
                  View scope &amp; pricing <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>

          <div className="hx-center" data-rv>
            <Link className="hx-btn hx-btn-gold" href="/portfolio">
              View Our Portfolio <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ ACADEMY (dark) ============ */}
      <section className="hx-section hx-dark" aria-labelledby="hx-acad-title">
        <div className="hx-wrap">
          <Head
            dark
            eyebrow="Skill academy in Lahore"
            id="hx-acad-title"
            lead="Practical, mentor-led courses at our Lahore campus, taught by the engineers who deliver our services."
          >
            Learn the Skills <b>We Use on Client Work</b>
          </Head>

          <div className="hx-courses">
            {academy.map((c, i) => (
              <article key={c.slug || c.title} className="hx-course" data-rv style={rv(i * 80)}>
                <div className="hx-course-top">
                  <span className="hx-course-dur">{c.duration}</span>
                  {i === 0 && <em className="hx-tag">HOT</em>}
                  {i === 1 && <em className="hx-tag">CAREER</em>}
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <div className="hx-course-act">
                  <Link className="hx-link-gold" href={c.slug ? `/courses/${c.slug}` : '/courses'}>
                    Syllabus <ArrowUpRight size={15} />
                  </Link>
                  <Link className="hx-link-muted" href={`/contact?type=admission&course=${encodeURIComponent(c.slug || c.title)}`}>
                    Contact for Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="hx-guarantee" data-rv>
            <span className="hx-guarantee-ic">
              <Award size={22} />
            </span>
            <div>
              <b>Learn &amp; Earn Guarantee</b>
              <span>Hands-on corporate labs, certified mentors, a verified diploma and direct internship access.</span>
            </div>
            <div className="hx-guarantee-act">
              <a
                className="hx-btn hx-btn-wa"
                href={waLink('Assalam o Alaikum, I want details about the next Academy batch.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp size={16} /> Ask about next batch
              </a>
              <Link className="hx-btn hx-btn-white" href="/courses">
                View All Courses <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ WHY US ============ */}
      <section className="hx-section" aria-labelledby="hx-why-title">
        <div className="hx-wrap">
          <Head eyebrow="Why choose our security team" id="hx-why-title">
            Built on <b>Trust, Precision &amp; Security</b>
          </Head>

          <div className="hx-stats" data-rv>
            {STATS.map((s) => (
              <div key={s.label}>
                <b>
                  {s.value}
                  <em>{s.suffix}</em>
                </b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <ul className="hx-features hx-features-4">
            {WHY.map((w, i) => {
              const Icon = w.icon;
              return (
                <li key={w.title} className="hx-feature" data-rv style={rv(i * 80)}>
                  <span className="hx-feature-ic">
                    <Icon size={22} strokeWidth={1.7} />
                  </span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ INSIGHTS ============ */}
      <section className="hx-section hx-tight-top" aria-labelledby="hx-ins-title">
        <div className="hx-wrap">
          <Head eyebrow="Cyber security insights" id="hx-ins-title">
            Latest Security <b>Insights</b>
          </Head>

          <div className="hx-posts">
            {articles.map((p, i) => (
              <Link key={p.href} className="hx-post" href={p.href} data-rv style={rv(i * 80)}>
                <span className="hx-post-media">
                  {/* blog covers can come from any host, so a plain lazy img is used */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.title} loading="lazy" decoding="async" />
                  <span className="hx-post-cat">{p.category}</span>
                </span>
                <h3>{p.title}</h3>
                {p.summary && <p>{p.summary}</p>}
              </Link>
            ))}
          </div>

          <div className="hx-center" data-rv>
            <Link className="hx-btn hx-btn-line" href="/blog">
              All articles <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* FAQ box */}
          <div className="hx-faqbox" data-rv>
            <div className="hx-faqbox-head">
              <span className="hx-eyebrow">FAQs · Lahore</span>
              <h2 className="hx-h hx-h-sm">
                Frequently Asked <b>Questions</b>
              </h2>
              <p>Quick answers about our cyber security, IT services and courses in Lahore. Still have questions? Our team is one message away.</p>
            </div>
            <div className="hx-faqs">
              {FAQS.map((f, i) => (
                <details key={f.q} className="hx-faq" open={i === 0}>
                  <summary>
                    <span>{f.q}</span>
                    <span className="hx-faq-ic" aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
            <div className="hx-actions hx-actions-center">
              <Link className="hx-btn hx-btn-ink" href="/faq">
                All FAQs <ArrowUpRight size={16} />
              </Link>
              <a
                className="hx-btn hx-btn-wa"
                href={waLink('Hello Dream Cyber Security Pakistan, I have a question.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp size={16} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CTA (soft gold) ============ */}
      <section className="hx-cta" aria-labelledby="hx-cta-title">
        <div className="hx-cta-inner" data-rv>
          <span className="hx-eyebrow">Get in touch</span>
          <h2 id="hx-cta-title" className="hx-h">
            Ready to Fortify Your Enterprise &amp; <b>Innovate With AI?</b>
          </h2>
          <p className="hx-lead">
            Book a confidential cybersecurity evaluation, request a project proposal, or ask about the next Academy
            batch — our Lahore team replies within 2–4 business hours.
          </p>
          <div className="hx-actions hx-actions-center">
            <Link className="hx-btn hx-btn-ink" href="/contact?type=security_audit">
              Schedule Security Audit <ArrowUpRight size={16} />
            </Link>
            <Link className="hx-btn hx-btn-white" href="/contact?type=quote">
              Request a Proposal
            </Link>
            <a
              className="hx-btn hx-btn-wa"
              href={waLink('Hello Dream Cyber Security Pakistan, I would like to get in touch.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp size={17} /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
