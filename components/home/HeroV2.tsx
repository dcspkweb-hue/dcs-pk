import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';

/** Free Unsplash photos (Unsplash License), one per service. */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=560&h=700&fit=crop&q=70&auto=format`;

const COL_A = [
  { label: 'Cyber Security', slug: 'cybersecurity-services', img: u('1614064641938-3bbee52942c7') },
  { label: 'Web Development', slug: 'web-design-development', img: u('1461749280684-dccba630e2f6') },
  { label: 'AI Automation', slug: 'ai-automation-chatbot-development', img: u('1531746790731-6c087fecd65a') },
  { label: 'Video Editing', slug: 'video-editing-motion-graphics', img: u('1574717024653-61fd2cf4d44d') },
];
const COL_B = [
  { label: 'App Development', slug: 'software-application-development', img: u('1551650975-87deedd944c3') },
  { label: 'Digital Marketing', slug: 'digital-marketing-seo', img: u('1460925895917-afdab827c52f') },
  { label: 'Graphic Design', slug: 'graphic-design-branding', img: u('1561070791-2526d30994b5') },
  { label: 'Cloud & DevOps', slug: 'cloud-devops-solutions', img: u('1558494949-ef010cbdcc31') },
];

interface HeroV2Props {
  tag: string;
  titlePrefix: string;
  titleHighlight: string;
  desc: string;
  whatsappHref: string;
  stats: { value: string; label: string }[];
}

function Column({ items, reverse }: { items: typeof COL_A; reverse?: boolean }) {
  // the list is rendered twice so the vertical loop is seamless
  const loop = [...items, ...items];
  return (
    <div className={`hv-col${reverse ? ' hv-col-rev' : ''}`}>
      <div className="hv-track">
        {loop.map((s, i) => (
          <Link
            key={`${s.slug}-${i}`}
            href={`/services/${s.slug}`}
            className="hv-card"
            aria-hidden={i >= items.length ? true : undefined}
            tabIndex={i >= items.length ? -1 : undefined}
          >
            <Image src={s.img} alt={i < items.length ? `${s.label} services in Lahore` : ''} fill sizes="260px" priority={i < 2} />
            <span className="hv-card-label">{s.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Desktop hero: editorial headline on the left, two auto-scrolling columns of service photos on the right. */
export default function HeroV2({ tag, titlePrefix, titleHighlight, desc, whatsappHref, stats }: HeroV2Props) {
  return (
    <section className="hv" aria-labelledby="hv-title">
      <div className="hv-inner">
        <div className="hv-copy">
          <span className="hv-eyebrow">{tag}</span>
          <h1 id="hv-title" className="hv-title">
            <span className="hv-light">{titlePrefix}</span> <b>{titleHighlight}</b>
          </h1>
          <p className="hv-desc">{desc}</p>
          <div className="hv-ctas">
            <Link href="/contact" className="hv-btn hv-btn-dark">
              Get Security Consultation <ArrowUpRight size={18} />
            </Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="hv-btn hv-btn-line">
              <FaWhatsapp size={18} /> WhatsApp Us
            </a>
          </div>
          <dl className="hv-stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hv-media">
          <Column items={COL_A} />
          <Column items={COL_B} reverse />
        </div>
      </div>
    </section>
  );
}
