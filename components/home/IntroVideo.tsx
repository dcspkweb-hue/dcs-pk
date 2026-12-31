'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';

const VIDEO_ID = '9tqs-rplass';
const POSTER = '/images/intro-poster.webp'; // the video's own YouTube thumbnail, resized
const BASE = `https://www.youtube-nocookie.com/embed/${VIDEO_ID}`;

// Desktop: muted autoplay loop, no player chrome (cropped by CSS).
const AMBIENT =
  `${BASE}?autoplay=1&mute=1&loop=1&playlist=${VIDEO_ID}&controls=0&disablekb=1` +
  `&modestbranding=1&rel=0&cc_load_policy=0&playsinline=1&iv_load_policy=3&fs=0&enablejsapi=1`;
// Phones: YouTube shrinks the chrome-less autoplay player into a corner, so we show the
// poster and start the standard player (which sizes correctly) on tap.
const ON_TAP = `${BASE}?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${VIDEO_ID}`;

/**
 * Portrait intro video.
 * With `src` (a self-hosted mp4) it plays in a plain <video> everywhere, with no YouTube UI.
 */
export default function IntroVideo({ src }: { src?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const [mode, setMode] = useState<'pending' | 'desktop' | 'mobile'>('pending');
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false); // YouTube is ~1.5 MB, so it waits until the video is almost in view
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px), (pointer: coarse)');
    const pick = () => setMode(mq.matches ? 'mobile' : 'desktop');
    pick();
    mq.addEventListener('change', pick);
    return () => mq.removeEventListener('change', pick);
  }, []);

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const next = !muted;
    if (video.current) {
      video.current.muted = next;
      if (!next) void video.current.play();
    } else {
      const win = frame.current?.contentWindow;
      if (!win) return;
      const send = (func: string, args: unknown[] = []) =>
        win.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
      if (next) send('mute');
      else {
        send('unMute');
        send('setVolume', [100]);
        send('playVideo');
      }
    }
    setMuted(next);
  };

  const soundButton = (
    <button
      type="button"
      className="hx-video-sound"
      onClick={toggleSound}
      aria-label={muted ? 'Unmute video' : 'Mute video'}
      aria-pressed={!muted}
    >
      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
    </button>
  );

  if (src) {
    return (
      <div className="hx-video hx-video-portrait">
        <video ref={video} src={src} poster={POSTER} autoPlay muted loop playsInline preload="metadata" aria-label="Dream Cyber Security intro video" />
        {soundButton}
      </div>
    );
  }

  if (mode === 'desktop' && near) {
    return (
      <div className="hx-video hx-video-portrait">
        <iframe
          ref={frame}
          className="hx-video-ambient"
          src={AMBIENT}
          title="Dream Cyber Security intro video"
          allow="autoplay; encrypted-media; picture-in-picture"
          loading="lazy"
          tabIndex={-1}
        />
        {soundButton}
      </div>
    );
  }

  return (
    <div ref={holder} className="hx-video hx-video-portrait">
      {tapped ? (
        <iframe
          className="hx-video-full"
          src={ON_TAP}
          title="Dream Cyber Security intro video"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" className="hx-video-poster" onClick={() => setTapped(true)} aria-label="Play intro video">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={POSTER} alt="Dream Cyber Security intro video" loading="lazy" decoding="async" />
          <span className="hx-video-play">
            <Play size={24} fill="currentColor" />
          </span>
        </button>
      )}
    </div>
  );
}
