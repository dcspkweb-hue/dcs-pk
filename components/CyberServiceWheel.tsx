'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { services as defaultServices, Service, SERVICE_IMAGES } from '@/lib/services';

interface CyberServiceWheelProps {
  services?: any[];
}

// Same sizes string for the sharp poster and its blurred backdrop so both share one download
const IMAGE_SIZES = '(max-width: 960px) 92vw, 560px';

export default function CyberServiceWheel({ services: propServices }: CyberServiceWheelProps) {
  const services: Service[] = useMemo(() => {
    if (!propServices || propServices.length === 0) {
      return defaultServices;
    }

    const slugCounts = defaultServices.reduce<Record<string, number>>((acc, s) => {
      acc[s.slug] = (acc[s.slug] || 0) + 1;
      return acc;
    }, {});

    return defaultServices.map((defSvc) => {
      const normalizedDefTitle = defSvc.title.toLowerCase();
      const match =
        propServices.find((p: any) => p.slug && p.slug === defSvc.slug) ||
        propServices.find((p: any) => p.title && p.title.toLowerCase() === normalizedDefTitle);

      if (!match) return defSvc;

      if (slugCounts[defSvc.slug] > 1) {
        return {
          ...defSvc,
          slug: match.slug || defSvc.slug,
        };
      }

      return {
        ...defSvc,
        title: match.title || defSvc.title,
        desc: match.summary || match.description || defSvc.desc,
        slug: match.slug || defSvc.slug,
      };
    });
  }, [propServices]);

  const [activeIdx, setActiveIdx] = useState(0);
  // Auto-advance through services until the visitor picks one themselves
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const activeSvc = services[activeIdx] || services[0];
  const ActiveIcon = activeSvc.icon;
  const activeImage = SERVICE_IMAGES[activeSvc.slug];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAutoplay(false);
    }
  }, []);

  // Only run the autoplay timer while the section is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // On the mobile pill bar, keep the active pill in view without scrolling the page
  useEffect(() => {
    const list = listRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) return;
    const tab = list.children[activeIdx] as HTMLElement | undefined;
    if (!tab) return;
    list.scrollTo({ left: tab.offsetLeft - 16, behavior: 'smooth' });
  }, [activeIdx]);

  const goNext = useCallback(() => {
    setActiveIdx((i) => (i + 1) % services.length);
  }, [services.length]);

  const selectTab = (idx: number) => {
    setAutoplay(false);
    setActiveIdx(idx);
  };

  const sectionClass = [
    'section dcs-services-showcase',
    autoplay ? 'is-autoplay' : '',
    inView ? 'is-inview' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section ref={sectionRef} className={sectionClass} id="services-wheel" aria-label="Our Services">
      <div className="dcs-svc-aurora" aria-hidden="true" />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Section Header */}
        <div className="dcs-svc-head">
          <div>
            <span className="eyebrow">Dream Cyber Security</span>
            <h2 className="dcs-svc-title">
              Our <em>Services</em>
            </h2>
            <p className="dcs-svc-subtitle">
              Select a capability to explore how we secure, automate, and scale modern enterprises.
            </p>
          </div>
          <Link href="/services" className="dcs-svc-all-link">
            <span>View All Services</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Interactive Split Showcase: Selector List + Live Spotlight */}
        <div className="dcs-svc-grid">
          {/* Left: Interactive Capability Selector */}
          <div className="dcs-svc-list" role="tablist" aria-label="Service capabilities" ref={listRef}>
            {services.map((svc, idx) => {
              const IconComp = svc.icon;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={svc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTab(idx)}
                  className={`dcs-svc-tab ${isActive ? 'is-active' : ''}`}
                >
                  <span className="dcs-svc-tab-ic">
                    <IconComp size={19} strokeWidth={1.9} />
                  </span>
                  <span className="dcs-svc-tab-text">
                    <strong>{svc.short}</strong>
                    <small>{svc.points[0]}</small>
                  </span>
                  <ChevronRight size={16} className="dcs-svc-tab-arrow" />
                  {isActive && autoplay && (
                    <span
                      key={activeIdx}
                      className="dcs-svc-tab-progress"
                      aria-hidden="true"
                      onAnimationEnd={goNext}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Active Capability Spotlight Card */}
          <div className="dcs-svc-spotlight" role="tabpanel" aria-label={activeSvc.title}>
            <div className="dcs-svc-card">
              <span className="dcs-svc-particles" aria-hidden="true" />

              {activeImage && (
                <div className="dcs-svc-media" key={`media-${activeIdx}`}>
                  <Image
                    src={activeImage}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes={IMAGE_SIZES}
                    className="dcs-svc-media-backdrop"
                  />
                  <div className="dcs-svc-media-frame">
                    <Image
                      src={activeImage}
                      alt={`${activeSvc.title} by Dream Cyber Security`}
                      fill
                      sizes={IMAGE_SIZES}
                      className="dcs-svc-media-img"
                    />
                  </div>
                  <span className="dcs-svc-live-badge">
                    <span className="dcs-svc-live-dot" />
                    <span>
                      {String(activeIdx + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                    </span>
                  </span>
                  <div className="dcs-svc-card-icon">
                    <ActiveIcon size={24} strokeWidth={1.8} />
                  </div>
                </div>
              )}

              <div className="dcs-svc-body" key={`body-${activeIdx}`}>
                {!activeImage && (
                  <div className="dcs-svc-card-top">
                    <span className="dcs-svc-live-badge">
                      <span className="dcs-svc-live-dot" />
                      <span>
                        {String(activeIdx + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                      </span>
                    </span>
                    <div className="dcs-svc-card-icon">
                      <ActiveIcon size={24} strokeWidth={1.8} />
                    </div>
                  </div>
                )}

                <h3 className="dcs-svc-card-heading">{activeSvc.title}</h3>
                <p className="dcs-svc-card-desc">{activeSvc.desc}</p>

                <ul className="dcs-svc-points" aria-label="Key deliverables">
                  {activeSvc.points.map((pt) => (
                    <li key={pt}>
                      <CheckCircle2 size={14} className="dcs-svc-check" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="dcs-svc-actions">
                  <Link
                    href={`/services/${activeSvc.slug}`}
                    className="dcs-svc-btn-primary"
                    title={`Explore ${activeSvc.title}`}
                  >
                    <span>Explore Capability</span>
                    <ArrowUpRight size={17} />
                  </Link>
                  <Link
                    href={`/contact?inquiry_type=service_inquiry&target=${encodeURIComponent(activeSvc.title)}`}
                    className="dcs-svc-btn-secondary"
                  >
                    <span>Request Consultation</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
