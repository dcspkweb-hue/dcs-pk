'use client';

import { useEffect } from 'react';

/** Pauses the drawings' animations while they are off screen (CSS: svg[data-off] * { animation-play-state: paused }) */
export default function MotionPause() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const svgs = Array.from(document.querySelectorAll<SVGSVGElement>('.sv svg'));
    const io = new IntersectionObserver((entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.removeAttribute('data-off');
        else en.target.setAttribute('data-off', '');
      })
    );
    svgs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return null;
}
