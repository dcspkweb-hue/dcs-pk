'use client';

import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export interface RailService {
  title: string;
  slug: string;
  summary: string;
  image?: string;
}

/**
 * Horizontal, scroll-snapping rail of service image cards.
 * Auto-advances one card every few seconds and loops back at the end. It pauses only while
 * hovered (and while off screen, or for reduced-motion users).
 */
const AUTO_MS = 3200;

export default function ServicesRail({ services }: { services: RailService[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const step = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.hx-rail-card');
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const amount = card ? card.offsetWidth + gap : el.clientWidth;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  }, []);

  // auto-advance
  const paused = useRef(false);
  const visible = useRef(false);
  useEffect(() => {
    const el = railRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.3 });
    io.observe(el);

    const pause = () => (paused.current = true);
    const resume = () => (paused.current = false);
    const wrap = el.parentElement ?? el;
    wrap.addEventListener('pointerenter', pause);
    wrap.addEventListener('pointerleave', resume);

    const timer = window.setInterval(() => {
      if (paused.current || !visible.current || document.hidden) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        step();
      }
    }, AUTO_MS);

    return () => {
      window.clearInterval(timer);
      io.disconnect();
      wrap.removeEventListener('pointerenter', pause);
      wrap.removeEventListener('pointerleave', resume);
    };
  }, [step]);

  return (
    <div className="hx-rail-wrap">
      <div className="hx-rail" ref={railRef} role="list" aria-label="Our services">
        {services.map((s, i) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="hx-rail-card" role="listitem">
            <span className="hx-rail-media">
              {s.image && (
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1100px) 40vw, 320px"
                  loading={i < 4 ? 'eager' : 'lazy'}
                />
              )}
              <span className="hx-rail-num">{String(i + 1).padStart(2, '0')}</span>
            </span>
            <span className="hx-rail-body">
              <h3>{s.title}</h3>
              <span className="hx-rail-sum">{s.summary}</span>
              <span className="hx-rail-go">
                Explore Capability <ArrowUpRight size={15} />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
