'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Sparkles, ChevronRight } from 'lucide-react';
import { services as defaultServices, Service } from '@/lib/services';

interface CyberServiceWheelProps {
  services?: any[];
}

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
  const activeSvc = services[activeIdx] || services[0];
  const ActiveIcon = activeSvc.icon;

  return (
    <section className="section dcs-services-showcase" id="services-wheel" aria-label="Our Services">
      <div className="dcs-svc-glow" aria-hidden="true" />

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
          <div className="dcs-svc-list" role="tablist" aria-label="Service capabilities">
            {services.map((svc, idx) => {
              const IconComp = svc.icon;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={svc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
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
                </button>
              );
            })}
          </div>

          {/* Right: Active Capability Spotlight Card */}
          <div className="dcs-svc-spotlight" role="tabpanel" aria-label={activeSvc.title}>
            <div className="dcs-svc-card">
              <div className="dcs-svc-card-top">
                <span className="dcs-svc-live-badge">
                  <span className="dcs-svc-live-dot" />
                  <span>
                    {String(activeIdx + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')} · ACTIVE CAPABILITY
                  </span>
                </span>
                <div className="dcs-svc-card-icon">
                  <ActiveIcon size={28} strokeWidth={1.8} />
                </div>
              </div>

              <h3 className="dcs-svc-card-heading">{activeSvc.title}</h3>
              <p className="dcs-svc-card-desc">{activeSvc.desc}</p>

              <div className="dcs-svc-deliverables">
                <span className="dcs-svc-deliv-label">
                  <Sparkles size={13} /> Key Deliverables
                </span>
                <ul className="dcs-svc-points">
                  {activeSvc.points.map((pt) => (
                    <li key={pt}>
                      <CheckCircle2 size={15} className="dcs-svc-check" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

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
    </section>
  );
}
