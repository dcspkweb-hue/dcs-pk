import Link from 'next/link';
import Image from 'next/image';
import localFont from 'next/font/local';
import { ArrowRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import HeroEarthCanvas from './HeroEarthCanvas';
import './hero-earth.css';

const barlow = localFont({
  src: [
    { path: '../../app/fonts/barlow-500.woff2', weight: '500' },
    { path: '../../app/fonts/barlow-600.woff2', weight: '600' },
    { path: '../../app/fonts/barlow-700.woff2', weight: '700' },
  ],
  variable: '--font-eh',
  display: 'swap',
  preload: false, // keeps the network free for the globe image, the largest thing on screen
});

interface HeroEarthProps {
  /** Small gold line. It sits inside the h1 on purpose: it carries the main keyword. */
  tag: string;
  titlePrefix: string;
  titleHighlight: string;
  desc: string;
  whatsappHref: string;
  stats: { value: string; label: string; short: string }[];
}

/**
 * Home hero: night-side Earth with a sunrise, and service signals around Lahore.
 * All text is server-rendered HTML. The animation is decoration (aria-hidden): a still frame is drawn once
 * the page is idle, and it starts moving on the first interaction or a few seconds after load.
 */
export default function HeroEarth({ tag, titlePrefix, titleHighlight, desc, whatsappHref, stats }: HeroEarthProps) {
  return (
    <section className={`eh ${barlow.variable}`} aria-labelledby="eh-title">
      {/* CSS places this square exactly on the globe. The canvas measures it, so the two always line up. */}
      <div className="eh-globe" data-eh-globe aria-hidden="true">
        <div className="eh-poster">
          <Image src="/images/hero/earth-poster.webp" alt="" fill sizes="(max-width: 640px) 130vw, (max-width: 1080px) 160vw, 1700px" priority />
        </div>
      </div>
      <HeroEarthCanvas />

      <div className="eh-inner">
        <div className="eh-copy">
          <h1 id="eh-title" className="eh-title">
            <span className="eh-kicker">{tag} </span>
            <span className="eh-headline">
              {titlePrefix} {titleHighlight}
            </span>
          </h1>
          <p className="eh-desc">{desc}</p>
          <div className="eh-ctas">
            <Link href="/contact?type=security_audit" className="eh-btn eh-btn-gold">
              Get a security audit <ArrowRight className="eh-arrow" size={22} strokeWidth={2.6} aria-hidden="true" />
            </Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="eh-btn eh-btn-line">
              <FaWhatsapp size={22} aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </div>
        <div className="eh-gap" aria-hidden="true" />
      </div>

      <dl className="eh-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <dt>
              <span className="eh-long">{s.label}</span>
              <span className="eh-short" aria-hidden="true">{s.short}</span>
            </dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
