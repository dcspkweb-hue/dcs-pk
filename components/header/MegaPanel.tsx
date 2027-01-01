import React from 'react';
import Link from 'next/link';
import type { DrawingTone } from '@/components/pages/drawings';
import type { MenuStrip } from './menu-data';

export interface PanelCard {
  key: string;
  drawing: string;
  tone: DrawingTone;
  title?: string;
  text?: string;
}

export const Arrow = () => (
  <svg aria-hidden="true" className="dh-ar" viewBox="0 0 24 24">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/**
 * One desktop mega menu: picture cards on the left, links on the right, a sand strip at the bottom.
 * The links stay in the server HTML while the panel is closed (it is hidden with CSS).
 * Links inside the right column carry data-card="<index>" so hover or focus shows their card.
 */
export default function MegaPanel({
  id,
  open,
  cards,
  active,
  strip,
  label,
  children,
}: {
  id: string;
  open: boolean;
  cards: PanelCard[];
  active: number;
  strip: MenuStrip;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`dh-pn${open ? ' on' : ''}`} id={id} role="region" aria-label={label}>
      <div className="dh-w dh-pg">
        <div className="dh-sg" aria-hidden="true">
          {cards.map((c, i) => (
            <div key={c.key} className={`dh-st dh-${c.tone}${i === active ? ' on' : ''}${c.title ? '' : ' dh-only'}`}>
              <span className="dh-art" dangerouslySetInnerHTML={{ __html: c.drawing }} />
              {c.title && (
                <div>
                  <b>{c.title}</b>
                  {c.text && <p>{c.text}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="dh-links">{children}</div>
      </div>
      <div className="dh-sp">
        <div className="dh-w">
          <p>
            <b>{strip.lead}</b> {strip.text}
          </p>
          <span className="dh-lk">
            {strip.links.map((l) => (
              <Link key={l.href} className="dh-tl" href={l.href}>
                {l.label}
                <Arrow />
              </Link>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
