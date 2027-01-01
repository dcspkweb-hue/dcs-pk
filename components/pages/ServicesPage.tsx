import Link from 'next/link';
import './pages.css';
import { pagesFont } from './fonts';
import Hero from './Hero';
import ProcessLine from './ProcessLine';
import InquirySection from './InquirySection';
import MotionPause from './MotionPause';
import { PanelDrawing, SceneDrawing } from './Drawing';
import { SECURITY_MAP_SVG, SERVICES_CORE_SVG, SERVICE_DRAWINGS } from './drawings';
import { SERVICE_CARDS, SERVICE_GROUPS, SECURITY_SLUG, serviceName, serviceOptions } from './service-data';

interface ServicesPageProps {
  services: Array<{ slug: string; title: string; summary?: string }>;
  whatsappHref: string;
  phone: string;
  stats: { projects: string; clients: string; years: string };
}

export default function ServicesPage({ services, whatsappHref, phone, stats }: ServicesPageProps) {
  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const cyber = bySlug.get(SECURITY_SLUG);
  const grouped = new Set([SECURITY_SLUG, ...SERVICE_GROUPS.flatMap((g) => g.slugs)]);
  // A service added in the admin later still appears, at the end of the last group
  const extra = services.filter((s) => !grouped.has(s.slug)).map((s) => s.slug);
  const groups = SERVICE_GROUPS.map((g, i) => ({
    ...g,
    slugs: [...g.slugs.filter((s) => bySlug.has(s)), ...(i === SERVICE_GROUPS.length - 1 ? extra : [])],
  })).filter((g) => g.slugs.length);

  return (
    <div className={`sv ${pagesFont.variable}`}>
      <Hero
        title="Enterprise technology services"
        text="Cybersecurity, software, AI automation and digital growth, engineered to international security standards with zero-trust principles and modern engineering practices."
        primary={{ label: 'Get a security audit', href: '#inquiry' }}
        whatsappHref={whatsappHref}
        visual={<SceneDrawing svg={SERVICES_CORE_SVG} />}
      />

      <div className="w" style={{ paddingTop: 72 }}>
        <h2 className="h2">Everything your business needs to grow securely</h2>

        {cyber && (
          <Link className="feat" href={`/services/${SECURITY_SLUG}`}>
            <div>
              <h3>{SERVICE_CARDS[SECURITY_SLUG].name}</h3>
              <p>{SERVICE_CARDS[SECURITY_SLUG].text}</p>
              <ul>
                <li>Penetration testing</li>
                <li>Security audits</li>
                <li>SOC monitoring</li>
              </ul>
              <span className="more">See cybersecurity services</span>
            </div>
            <SceneDrawing svg={SECURITY_MAP_SVG} />
          </Link>
        )}

        {groups.map((g) => (
          <div key={g.title}>
            <div className="grp">
              <h3>{g.title}</h3>
              <span>{g.sub}</span>
            </div>
            <div className="grid">
              {g.slugs.map((slug) => {
                const s = bySlug.get(slug)!;
                const d = SERVICE_DRAWINGS[slug] || { ...SERVICE_DRAWINGS['software-application-development'], span: 6 };
                return (
                  <Link key={slug} className={`it c${d.span}`} href={`/services/${slug}`}>
                    <PanelDrawing svg={d.svg} tone={d.tone} />
                    <span>
                      <b>{serviceName(slug, s.title)}</b>
                      <span className="t">{SERVICE_CARDS[slug]?.text || s.summary}</span>
                    </span>
                    <span className="ar" aria-hidden="true">
                      →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <ProcessLine />

      <section className="w why">
        <div>
          <h2 className="h2">Built in Lahore. Trusted worldwide.</h2>
          <ul>
            <li>
              <b>Security-first engineering</b>Every project follows international cybersecurity standards and
              zero-trust principles.
            </li>
            <li>
              <b>One partner, every service</b>Security, software, AI, design and marketing under one roof, with no
              hand-offs.
            </li>
            <li>
              <b>In-house team</b>Engineers, designers and marketers based in our Lahore headquarters.
            </li>
            <li>
              <b>Transparent delivery</b>Clear scope, fixed milestones and weekly progress reports.
            </li>
          </ul>
        </div>
        <dl className="nums">
          {stats.projects && (
            <div>
              <dt>Projects delivered</dt>
              <dd className="num">{stats.projects}</dd>
            </div>
          )}
          {stats.clients && (
            <div>
              <dt>Clients served</dt>
              <dd className="num">{stats.clients}</dd>
            </div>
          )}
          {stats.years && (
            <div>
              <dt>Years of experience</dt>
              <dd className="num">{stats.years}</dd>
            </div>
          )}
          <div>
            <dt>Business hours to reply</dt>
            <dd className="num">2–4</dd>
          </div>
        </dl>
      </section>

      <InquirySection variant="quote" options={serviceOptions(services)} whatsappHref={whatsappHref} phone={phone} />
      <MotionPause />
    </div>
  );
}
