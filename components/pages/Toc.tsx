'use client';

import { useEffect, useRef } from 'react';

/**
 * "On this page" for the long article. One list: open with a label on desktop, a closed <details> on phones.
 * Also keeps the article's sections (<details class="sec">) open on desktop and marks the section being read.
 */
export default function Toc({ items }: { items: Array<{ id: string; text: string }> }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const toc = ref.current;
    if (!toc) return;
    const sections = Array.from(document.querySelectorAll<HTMLDetailsElement>('.sv .art details.sec'));
    const desktop = window.matchMedia('(min-width: 801px)');
    const sync = () => {
      toc.open = desktop.matches;
      sections.forEach((d) => (d.open = desktop.matches));
    };
    sync();
    desktop.addEventListener('change', sync);

    const openTarget = (hash: string) => {
      if (!hash || hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      const sec = el?.closest('details.sec') as HTMLDetailsElement | null;
      if (sec) sec.open = true;
    };
    openTarget(window.location.hash);

    const links = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const onClick = (e: Event) => {
      openTarget((e.currentTarget as HTMLAnchorElement).hash);
      if (!desktop.matches) toc.open = false;
    };
    links.forEach((a) => a.addEventListener('click', onClick));

    const mark = (id: string) =>
      links.forEach((a) => {
        const on = a.hash === `#${id}`;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    const headings = links
      .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
      .filter((h): h is HTMLElement => Boolean(h));
    let io: IntersectionObserver | null = null;
    if (headings.length && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((en) => en.isIntersecting);
          if (visible.length) mark(visible[0].target.id);
        },
        { rootMargin: '-100px 0px -65% 0px' }
      );
      headings.forEach((h) => io!.observe(h));
    }

    return () => {
      desktop.removeEventListener('change', sync);
      links.forEach((a) => a.removeEventListener('click', onClick));
      io?.disconnect();
    };
  }, []);

  return (
    <details className="toc" ref={ref}>
      <summary>
        On this page <span aria-hidden="true">▾</span>
      </summary>
      <nav aria-label="On this page">
        {items.map((t, i) => (
          <a key={t.id} href={`#${t.id}`} className={i === 0 ? 'on' : undefined}>
            {t.text}
          </a>
        ))}
      </nav>
    </details>
  );
}
