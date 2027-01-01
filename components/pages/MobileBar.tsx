'use client';

import { useEffect, useRef } from 'react';

/** Phone-only bar above the bottom navigation; it steps aside while the inquiry form is on screen */
export default function MobileBar({ label, whatsappHref }: { label: string; whatsappHref: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const form = document.getElementById('inquiry');
    if (!bar || !form || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([en]) => bar.classList.toggle('off', en.isIntersecting), { threshold: 0.05 });
    io.observe(form);
    return () => io.disconnect();
  }, []);

  return (
    <div className="bar" ref={ref}>
      <a className="btn gold" href="#inquiry">
        {label}
      </a>
      <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
    </div>
  );
}
