import type React from 'react';
import Link from 'next/link';

interface HeroProps {
  crumbs?: Array<{ label: string; href?: string }>;
  /** Small gold label above the h1 when there is no breadcrumb */
  kicker?: string;
  /** Inline style for the h1 (long course titles use a smaller size) */
  titleStyle?: React.CSSProperties;
  title: string;
  text?: string;
  primary: { label: string; href: string };
  whatsappHref: string;
  /** Text of the WhatsApp button */
  secondaryLabel?: string;
  visual: React.ReactNode;
}

/** Dark hero with the page's h1 (full text in the server HTML), two buttons and a drawing */
export default function Hero({ crumbs, kicker, titleStyle, title, text, primary, whatsappHref, secondaryLabel = 'WhatsApp', visual }: HeroProps) {
  return (
    <section className="hero">
      <div className="w">
        <div>
          {crumbs && crumbs.length > 0 && (
            <nav className="cr" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <span key={c.label}>
                  {i > 0 && ' / '}
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </span>
              ))}
            </nav>
          )}
          {kicker && <div className="cr">{kicker}</div>}
          <h1 style={titleStyle}>{title}</h1>
          {text && <p>{text}</p>}
          <div className="cta">
            <a className="btn gold" href={primary.href}>
              {primary.label}
            </a>
            <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              {secondaryLabel}
            </a>
          </div>
        </div>
        {visual}
      </div>
    </section>
  );
}
