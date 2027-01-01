import Link from 'next/link';
import './pages.css';
import { pagesFont } from './fonts';
import Hero from './Hero';
import FactsStrip, { type Fact } from './FactsStrip';
import Faq, { type FaqEntry } from './Faq';
import ProcessLine from './ProcessLine';
import InquirySection from './InquirySection';
import Toc from './Toc';
import MobileBar from './MobileBar';
import MotionPause from './MotionPause';
import { PanelDrawing, SceneDrawing } from './Drawing';
import { SECURITY_MAP_SVG, SERVICE_DRAWINGS } from './drawings';
import { SECURITY_SLUG, SERVICE_CARDS, escapeHtml, serviceName, splitSections, takeFacts } from './service-data';

export interface RelatedItem {
  kind: 'project' | 'course' | 'post' | 'service';
  title: string;
  href: string;
}

interface ServiceDetailPageProps {
  service: {
    title: string;
    slug: string;
    summary?: string;
    features?: string;
    benefits?: string;
  };
  /** h1 from the Markdown file, or the service title */
  h1: string;
  /** Article HTML: the Markdown file, or the description paragraphs */
  html: string;
  toc: Array<{ id: string; text: string }>;
  faqs: FaqEntry[];
  related: RelatedItem[];
  options: string[];
  whatsappHref: string;
  phone: string;
}

const RELATED_LABEL: Record<RelatedItem['kind'], string> = {
  project: 'Project',
  course: 'Course',
  post: 'Guide',
  service: 'Service',
};

/** Article for a service without a Markdown file: the existing '<name>: how we work' heading and the description */
export const paragraphsHtml = (title: string, paras: string[]) =>
  `<h2 id="how-we-work">${escapeHtml(title.split(/\s[|:]\s?/)[0].trim())}: how we work</h2>\n` +
  paras.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n');

export default function ServiceDetailPage({
  service,
  h1,
  html,
  toc,
  faqs,
  related,
  options,
  whatsappHref,
  phone,
}: ServiceDetailPageProps) {
  const isSecurity = service.slug === SECURITY_SLUG;
  const name = serviceName(service.slug, service.title);
  const drawing = SERVICE_DRAWINGS[service.slug];

  const { html: articleHtml, facts } = takeFacts(html);
  const { intro, sections } = splitSections(articleHtml);
  // One set of markup: the first section reads as normal text, later ones are <details>
  // (collapsed on phones, open on desktop). Their text is in the HTML either way.
  const article =
    intro +
    sections
      .map((s, i) =>
        i === 0 ? s.heading + s.body : `<details class="sec"><summary>${s.heading}</summary>${s.body}</details>`
      )
      .join('\n');

  const features = String(service.features || '')
    .split('\n')
    .map((f) => f.trim())
    .filter(Boolean);
  const benefits = String(service.benefits || '').trim();
  const primaryLabel = isSecurity ? 'Get a security audit' : 'Get a quote';

  return (
    <div className={`sv ${pagesFont.variable}`}>
      <Hero
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: SERVICE_CARDS[service.slug]?.short || service.title },
        ]}
        title={h1}
        text={service.summary}
        primary={{ label: primaryLabel, href: '#inquiry' }}
        whatsappHref={whatsappHref}
        visual={
          isSecurity || !drawing ? (
            <SceneDrawing svg={SECURITY_MAP_SVG} />
          ) : (
            <PanelDrawing svg={drawing.svg} tone={drawing.tone} className="big" />
          )
        }
      />

      <FactsStrip facts={facts as Fact[]} />

      <div className={`w read${toc.length ? '' : ' solo'}`}>
        {toc.length > 0 && (
          <aside>
            <Toc items={toc} />
          </aside>
        )}
        <article className="art" dangerouslySetInnerHTML={{ __html: article }} />
      </div>

      <Faq items={faqs} />

      {(features.length > 0 || benefits) && (
        <div style={{ background: '#F1F1F8' }}>
          <div className="w fb">
            {features.length > 0 && (
              <div>
                <h2 className="h2" style={{ fontSize: 36 }}>
                  Key service features
                </h2>
                <ul>
                  {features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {benefits && (
              <div>
                <h2 className="h2" style={{ fontSize: 36 }}>
                  Strategic business benefits
                </h2>
                <p>{benefits}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <ProcessLine style={{ marginTop: 0 }} />

      {related.length > 0 && (
        <section className="w rel">
          <h2 className="h2">Related services, courses &amp; guides</h2>
          <div className="row">
            {related.map((r) => (
              <Link key={r.href} href={r.href}>
                <span>{RELATED_LABEL[r.kind]}</span>
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      <InquirySection variant="quote" options={options} selected={name} whatsappHref={whatsappHref} phone={phone} />
      <MobileBar label="Get a quote" whatsappHref={whatsappHref} />
      <MotionPause />
    </div>
  );
}
