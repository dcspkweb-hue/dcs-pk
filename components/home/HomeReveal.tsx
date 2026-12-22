'use client';

import { useEffect } from 'react';

/**
 * Lightweight scroll reveal for the home page.
 * Elements with [data-rv] fade and rise in once when they enter the viewport.
 * Without JS (or with reduced motion) everything is simply visible.
 */
export default function HomeReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-rv]'));
    if (reduce || !('IntersectionObserver' in window) || nodes.length === 0) return;

    root.classList.add('hx-rv-ready');

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    nodes.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      root.classList.remove('hx-rv-ready');
    };
  }, []);

  return null;
}
