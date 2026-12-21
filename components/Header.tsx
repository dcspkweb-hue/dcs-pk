'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa6';
import { Home, Shield, GraduationCap, Phone, LayoutGrid, X } from 'lucide-react';

interface HeaderProps {
  siteName?: string;
  whatsappNumber?: string;
  courses?: any[];
}

const FALLBACK_NAV_COURSES = [
  {
    title: 'AI Automation & Agents',
    slug: 'ai-automation',
    duration: '10 Weeks',
    overview: 'LLM workflows, agents & n8n',
    status: 'active',
    badge: 'HOT',
  },
  {
    title: 'Enterprise Web Dev',
    slug: 'web-development',
    duration: '14 Weeks',
    overview: 'Full-stack React, Next.js & APIs',
    status: 'active',
    badge: 'CAREER',
  },
  {
    title: 'Graphic Designing with AI',
    slug: 'graphic-designing-with-ai',
    duration: '3 Months',
    overview: 'Photoshop, Illustrator, Figma & Canva',
    status: 'active',
  },
  {
    title: 'Video Editing with AI',
    slug: 'video-editing-graphic-design',
    duration: '3 Months',
    overview: 'Premiere Pro, After Effects & DaVinci Resolve',
    status: 'active',
  },
  {
    title: 'Computer Basics & Office',
    slug: 'computer-basics',
    duration: '6 Weeks',
    overview: 'Digital literacy & cyber hygiene',
    status: 'active',
  },
];

export default function Header({
  siteName = 'Dream Cyber Security Pakistan',
  whatsappNumber = '923165478855',
  courses: initialCourses,
}: HeaderProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname || '';

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDetails, setOpenDetails] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [coursesList, setCoursesList] = useState<any[]>(
    Array.isArray(initialCourses) && initialCourses.length > 0 ? initialCourses : FALLBACK_NAV_COURSES
  );

  useEffect(() => {
    if (Array.isArray(initialCourses) && initialCourses.length > 0) {
      setCoursesList(initialCourses.filter((c: any) => c.status !== 'inactive'));
    } else {
      fetch('/api/courses')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setCoursesList(data.filter((c: any) => c.status !== 'inactive'));
          }
        })
        .catch(() => {});
    }
  }, [initialCourses]);

  const headerRef = useRef<HTMLElement | null>(null);
  const bottomNavRef = useRef<HTMLElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sliding pill position
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    opacity: number;
  }>({ left: 0, top: 0, width: 0, height: 0, opacity: 0 });

  // Small panels (Company, Insights) dynamic horizontal offset
  const [smOffsets, setSmOffsets] = useState<{ company: number; insights: number }>({
    company: 0,
    insights: 0,
  });

  // Close menus on pathname change
  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
    setPillStyle((prev) => ({ ...prev, opacity: 0 }));
  }, [pathname]);

  // Scroll shrink & progress line (cached maxScroll via ResizeObserver contentRect + rAF-throttled)
  useEffect(() => {
    let maxScroll = 0;
    let scrolledState = false;
    let lastProgressStr = '';
    let rafId: number | null = null;

    const applyScroll = () => {
      rafId = null;
      const y = window.scrollY;
      const nextScrolled = y > 20;
      if (nextScrolled !== scrolledState) {
        scrolledState = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (y === 0 && lastProgressStr === '') return;
      if (maxScroll === 0) {
        maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      }
      const progress = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;
      const progressStr = progress.toFixed(3);
      if (progressStr !== lastProgressStr) {
        lastProgressStr = progressStr;
        if (barRef.current) {
          barRef.current.style.setProperty('--p', progressStr);
        }
        if (headerRef.current) {
          headerRef.current.style.setProperty('--p', progressStr);
        }
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(applyScroll);
      }
    };

    const onResize = () => {
      maxScroll = 0;
      onScroll();
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        const h = entries[0]?.contentRect?.height;
        if (typeof h === 'number' && h > 0) {
          maxScroll = Math.max(h - window.innerHeight, 0);
        }
        onScroll();
      });
      ro.observe(document.documentElement);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Click outside and Escape key handler
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        headerRef.current &&
        !headerRef.current.contains(target) &&
        (!bottomNavRef.current || !bottomNavRef.current.contains(target))
      ) {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Prevent background scrolling and lock viewport when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.documentElement.classList.add('mobile-menu-open');
      document.body.classList.add('mobile-menu-open');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';

      const syncDrawerHeaderHeight = () => {
        if (headerRef.current) {
          const h = Math.round(headerRef.current.getBoundingClientRect().height);
          if (h > 0) {
            document.documentElement.style.setProperty('--dcs-header-h', `${h}px`);
          }
        }
      };
      syncDrawerHeaderHeight();

      // Prevent background touch scrolling on iOS & mobile Chrome
      const handleTouchMove = (e: TouchEvent) => {
        const target = e.target as HTMLElement | null;
        if (!target || !target.closest('.dcs-drawer')) {
          e.preventDefault();
        }
      };

      // Automatically close drawer if user expands window above mobile/tablet breakpoint
      const handleResize = () => {
        if (window.innerWidth > 1080) {
          setMobileOpen(false);
        } else {
          syncDrawerHeaderHeight();
        }
      };

      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('resize', handleResize);

      return () => {
        document.documentElement.classList.remove('mobile-menu-open');
        document.body.classList.remove('mobile-menu-open');
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        document.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('resize', handleResize);
      };
    } else {
      document.documentElement.classList.remove('mobile-menu-open');
      document.body.classList.remove('mobile-menu-open');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  }, [mobileOpen]);

  // Helper to move sliding pill indicator
  const movePill = (el: HTMLElement | null) => {
    if (!el || !barRef.current) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const r = el.getBoundingClientRect();
    const h = barRef.current.getBoundingClientRect();
    setPillStyle({
      left: r.left - h.left,
      top: r.top - h.top,
      width: r.width,
      height: r.height,
      opacity: 1,
    });
  };

  // Helper to position small mega panels under their trigger
  const positionSmPanel = (btn: HTMLElement, menuKey: 'company' | 'insights') => {
    if (!barRef.current) return;
    const b = btn.getBoundingClientRect();
    const h = barRef.current.getBoundingClientRect();
    const w = 420;
    const left = Math.min(Math.max(b.left - h.left + b.width / 2 - w / 2, 0), h.width - w);
    setSmOffsets((prev) => ({ ...prev, [menuKey]: left }));
  };

  const handleTriggerMouseEnter = (e: React.MouseEvent<HTMLButtonElement>, menuKey: string) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    movePill(e.currentTarget);
    if (menuKey === 'company' || menuKey === 'insights') {
      positionSmPanel(e.currentTarget, menuKey);
    }
    setActiveMenu(menuKey);
  };

  const handleLinkMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    movePill(e.currentTarget);
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 120);
  };

  const handleBarMouseLeave = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
      movePill(null);
    }, 180);
  };

  const handleMegaMouseEnter = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
  };

  const handleTriggerClick = (e: React.MouseEvent<HTMLButtonElement>, menuKey: string) => {
    e.preventDefault();
    if (activeMenu === menuKey) {
      setActiveMenu(null);
    } else {
      movePill(e.currentTarget);
      if (menuKey === 'company' || menuKey === 'insights') {
        positionSmPanel(e.currentTarget, menuKey);
      }
      setActiveMenu(menuKey);
    }
  };

  // Active route checking
  const isHome = pathname === '/';
  const isServices = pathname.startsWith('/services');
  const isAcademy = pathname.startsWith('/courses');
  const isCompany = pathname === '/about' || pathname.startsWith('/team');
  const isInsights =
    pathname === '/portfolio' ||
    pathname === '/videos' ||
    pathname.startsWith('/blog') ||
    pathname === '/faq';
  const isContact = pathname === '/contact';

  const isExactItem = (href: string) => {
    const cleanPath = pathname.replace(/\/$/, '') || '/';
    const cleanHref = href.split('?')[0].replace(/\/$/, '') || '/';
    return cleanPath === cleanHref;
  };

  const itemStyle = (href: string) => {
    return isExactItem(href) ? { background: '#fff7e8' } : undefined;
  };

  // Dynamic courses partitioning for desktop mega menu and mobile drawer
  const activeNavCourses = coursesList.length > 0 ? coursesList : FALLBACK_NAV_COURSES;
  const midPoint = Math.ceil(activeNavCourses.length / 2);
  const col1Courses = activeNavCourses.slice(0, midPoint);
  const col2Courses = activeNavCourses.slice(midPoint);

  const getCourseNavIcon = (slug: string) => {
    const s = slug.toLowerCase();
    if (s.includes('ai') || s.includes('bot') || s.includes('agent')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="8" width="16" height="12" rx="3" />
          <path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2" />
        </svg>
      );
    }
    if (s.includes('web') || s.includes('dev') || s.includes('code') || s.includes('software')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
        </svg>
      );
    }
    if (s.includes('design') || s.includes('graphic') || s.includes('video') || s.includes('motion')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="6" width="14" height="12" rx="2" />
          <path d="m16 10 6-3v10l-6-3" />
        </svg>
      );
    }
    if (s.includes('basic') || s.includes('office') || s.includes('computer')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M22 10 12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M22 10 12 5 2 10l10 5 10-5z" />
        <path d="M6 12v5c3 2 9 2 12 0v-5" />
      </svg>
    );
  };

  const renderCourseNavItem = (c: any, isMobile = false) => {
    const slug = (c.slug || '').replace(/^\/courses\/?/, '');
    const href = `/courses/${slug}`;
    const durationText = (c.duration || '10 Weeks').split('(')[0].trim().toUpperCase();

    let badgeEl = null;
    if (c.badge === 'HOT' || slug.includes('ai')) {
      badgeEl = <em className="tag-hot">HOT</em>;
    } else if (c.badge === 'CAREER' || slug.includes('web')) {
      badgeEl = <em className="tag-career">CAREER</em>;
    } else if (c.badge) {
      badgeEl = <em className="tag-hot">{c.badge}</em>;
    }

    let subtitle = c.overview || '';
    if (subtitle.length > 50) {
      subtitle = subtitle.slice(0, 48) + '...';
    }

    return (
      <Link
        key={slug || c._id || c.title}
        className="dcs-item"
        href={href}
        style={itemStyle(href)}
        onClick={() => {
          setActiveMenu(null);
          if (isMobile) setMobileOpen(false);
        }}
      >
        <span className="dcs-ic">{getCourseNavIcon(slug)}</span>
        <div>
          <b>
            {c.title} {badgeEl}
          </b>
          {subtitle && <span>{subtitle}</span>}
          <span>
            <em className="tag-wk">{durationText}</em>
          </span>
        </div>
        <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    );
  };

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '') || '923165478855'}`;

  return (
    <>
      <header
        ref={headerRef}
        className={`dcs-header ${scrolled ? 'scrolled' : ''} ${mobileOpen ? 'menu-open' : ''}`}
        id="dcsHeader"
      >
      <div ref={barRef} className="dcs-bar" onMouseLeave={handleBarMouseLeave}>
        {/* Sliding hover pill indicator */}
        <span
          className="dcs-pill"
          aria-hidden="true"
          style={{
            left: `${pillStyle.left}px`,
            top: `${pillStyle.top}px`,
            width: `${pillStyle.width}px`,
            height: `${pillStyle.height}px`,
            opacity: pillStyle.opacity,
          }}
        />

        {/* Brand Logo */}
        <Link
          href="/"
          className="dcs-logo"
          aria-label={`${siteName} — Home`}
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/logo.png"
            alt={siteName || 'Dream Cyber Security'}
            width={42}
            height={42}
            priority
          />
          <span>
            <b>DREAM CYBER SECURITY</b>
            <small>PAKISTAN</small>
          </span>
        </Link>

        {/* Desktop Main Navigation */}
        <ul className="dcs-nav">
          {/* HOME */}
          <li>
            <Link
              href="/"
              className={`dcs-link ${isHome ? 'current' : ''}`}
              onMouseEnter={handleLinkMouseEnter}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Home
            </Link>
          </li>

          {/* SERVICES */}
          <li>
            <button
              type="button"
              className={`dcs-link ${isServices ? 'current' : ''}`}
              aria-expanded={activeMenu === 'services'}
              aria-controls="m-services"
              onMouseEnter={(e) => handleTriggerMouseEnter(e, 'services')}
              onClick={(e) => handleTriggerClick(e, 'services')}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Services
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`dcs-mega ${activeMenu === 'services' ? 'open' : ''}`}
              id="m-services"
              onMouseEnter={handleMegaMouseEnter}
            >
              <div className="dcs-panel dcs-cols-3">
                {/* Col 1 */}
                <div className="dcs-col">
                  <div className="dcs-col-title">Cyber Defense &amp; Engineering</div>
                  <Link
                    className="dcs-item"
                    href="/services/cybersecurity-services"
                    style={itemStyle('/services/cybersecurity-services')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                      </svg>
                    </span>
                    <div>
                      <b>Cybersecurity Services</b>
                      <span>VAPT, SOC monitoring &amp; hardened defense</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/web-design-development"
                    style={itemStyle('/services/web-design-development')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
                      </svg>
                    </span>
                    <div>
                      <b>Web Design &amp; Development</b>
                      <span>High-performance secure web systems</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/software-application-development"
                    style={itemStyle('/services/software-application-development')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="m12 2 10 5-10 5L2 7z" />
                        <path d="m2 17 10 5 10-5M2 12l10 5 10-5" />
                      </svg>
                    </span>
                    <div>
                      <b>Software &amp; App Development</b>
                      <span>Bespoke enterprise software &amp; APIs</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/cloud-devops-solutions"
                    style={itemStyle('/services/cloud-devops-solutions')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M17.5 19H8a6 6 0 1 1 5.7-8H15a4.5 4.5 0 0 1 2.5 8z" />
                      </svg>
                    </span>
                    <div>
                      <b>Cloud &amp; DevOps Solutions</b>
                      <span>Zero-trust architecture &amp; CI/CD</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>

                {/* Col 2 */}
                <div className="dcs-col">
                  <div className="dcs-col-title">Automation &amp; Creative</div>
                  <Link
                    className="dcs-item"
                    href="/services/ai-automation-chatbot-development"
                    style={itemStyle('/services/ai-automation-chatbot-development')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="4" y="8" width="16" height="12" rx="3" />
                        <path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2" />
                      </svg>
                    </span>
                    <div>
                      <b>AI Automation &amp; Chatbots</b>
                      <span>LLM agents &amp; autonomous workflows</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/ecommerce-development"
                    style={itemStyle('/services/ecommerce-development')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="9" cy="20" r="1.5" />
                        <circle cx="18" cy="20" r="1.5" />
                        <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6" />
                      </svg>
                    </span>
                    <div>
                      <b>E-Commerce Development</b>
                      <span>High-conversion scalable online stores</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/video-editing-motion-graphics"
                    style={itemStyle('/services/video-editing-motion-graphics')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="2" y="6" width="14" height="12" rx="2" />
                        <path d="m16 10 6-3v10l-6-3" />
                      </svg>
                    </span>
                    <div>
                      <b>Video &amp; Motion Graphics</b>
                      <span>Cinematic post-production &amp; reels</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/services/graphic-design-branding"
                    style={itemStyle('/services/graphic-design-branding')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="13.5" cy="6.5" r="1" />
                        <circle cx="17.5" cy="10.5" r="1" />
                        <circle cx="8.5" cy="7.5" r="1" />
                        <circle cx="6.5" cy="12.5" r="1" />
                        <path d="M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 13.9C22 7.3 17.5 2 12 2z" />
                      </svg>
                    </span>
                    <div>
                      <b>Graphic Design &amp; Branding</b>
                      <span>Visual identities &amp; modern UI/UX</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>

                {/* Promo Card */}
                <div className="dcs-promo">
                  <span className="lbl">✦ All-in-one solution</span>
                  <div className="dcs-promo-title">Business Startup Package</div>
                  <p>Everything needed to launch securely: brand, web, cloud &amp; compliance in 21 days.</p>
                  <div className="chips">
                    <span>Branding</span>
                    <span>Fast Web</span>
                    <span>Domain/SSL</span>
                    <span>Cloud Setup</span>
                    <span>Audit</span>
                  </div>
                  <Link className="go" href="/contact?type=quote&service=startup-package">
                    Claim startup package
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </Link>
                </div>

                {/* Panel Footer Strip */}
                <div className="dcs-strip">
                  <span>
                    <b>Not sure what you need?</b> Our consultants reply within 2–4 business hours.
                  </span>
                  <Link href="/services">
                    Explore all services
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </li>

          {/* ACADEMY */}
          <li>
            <button
              type="button"
              className={`dcs-link ${isAcademy ? 'current' : ''}`}
              aria-expanded={activeMenu === 'academy'}
              aria-controls="m-academy"
              onMouseEnter={(e) => handleTriggerMouseEnter(e, 'academy')}
              onClick={(e) => handleTriggerClick(e, 'academy')}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Academy
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`dcs-mega ${activeMenu === 'academy' ? 'open' : ''}`}
              id="m-academy"
              onMouseEnter={handleMegaMouseEnter}
            >
              <div className="dcs-panel dcs-cols-3">
                {/* Col 1 */}
                <div className="dcs-col">
                  <div className="dcs-col-title">Specialized Engineering</div>
                  {col1Courses.map((c) => renderCourseNavItem(c))}
                </div>

                {/* Col 2 */}
                <div className="dcs-col">
                  <div className="dcs-col-title">Creative &amp; Foundations</div>
                  {col2Courses.map((c) => renderCourseNavItem(c))}
                </div>

                {/* Promo Card */}
                <div className="dcs-promo">
                  <span className="lbl">🎓 DCS Skill Academy</span>
                  <div className="dcs-promo-title">Learn &amp; Earn Guarantee</div>
                  <p>Hands-on corporate labs, certified professional mentors, verified diploma &amp; direct internship access.</p>
                  <div className="chips">
                    <span>Live Labs</span>
                    <span>Mentors</span>
                    <span>Diploma</span>
                    <span>Internship</span>
                  </div>
                  <Link className="go" href="/courses">
                    View all programs
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </Link>
                </div>

                {/* Panel Footer Strip */}
                <div className="dcs-strip">
                  <span>
                    <b>Next batch enrolling.</b> Online &amp; offline classes at our Lahore campus.
                  </span>
                  <Link href="/contact?type=admission">
                    Contact for details
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </li>

          {/* COMPANY */}
          <li>
            <button
              type="button"
              className={`dcs-link ${isCompany ? 'current' : ''}`}
              aria-expanded={activeMenu === 'company'}
              aria-controls="m-company"
              onMouseEnter={(e) => handleTriggerMouseEnter(e, 'company')}
              onClick={(e) => handleTriggerClick(e, 'company')}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Company
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`dcs-mega sm ${activeMenu === 'company' ? 'open' : ''}`}
              id="m-company"
              style={{ left: smOffsets.company ? `${smOffsets.company}px` : undefined }}
              onMouseEnter={handleMegaMouseEnter}
            >
              <div className="dcs-panel dcs-cols-1">
                <div className="dcs-col" style={{ paddingBottom: '4px' }}>
                  <Link
                    className="dcs-item"
                    href="/about"
                    style={itemStyle('/about')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                      </svg>
                    </span>
                    <div>
                      <b>About Our Firm</b>
                      <span>Our mission, security standards &amp; leadership</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/team"
                    style={itemStyle('/team')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
                      </svg>
                    </span>
                    <div>
                      <b>Leadership &amp; Team</b>
                      <span>Certified cybersecurity architects &amp; engineers</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>

                <div className="dcs-strip">
                  <span>
                    <b>We’re hiring.</b> Join our team
                  </span>
                  <Link href="/team#careers">
                    Careers
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </li>

          {/* INSIGHTS */}
          <li>
            <button
              type="button"
              className={`dcs-link ${isInsights ? 'current' : ''}`}
              aria-expanded={activeMenu === 'insights'}
              aria-controls="m-insights"
              onMouseEnter={(e) => handleTriggerMouseEnter(e, 'insights')}
              onClick={(e) => handleTriggerClick(e, 'insights')}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Insights
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`dcs-mega sm ${activeMenu === 'insights' ? 'open' : ''}`}
              id="m-insights"
              style={{ left: smOffsets.insights ? `${smOffsets.insights}px` : undefined }}
              onMouseEnter={handleMegaMouseEnter}
            >
              <div className="dcs-panel dcs-cols-1">
                <div className="dcs-col" style={{ paddingBottom: '4px' }}>
                  <Link
                    className="dcs-item"
                    href="/portfolio"
                    style={itemStyle('/portfolio')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="2" y="7" width="20" height="14" rx="2" />
                        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                      </svg>
                    </span>
                    <div>
                      <b>Delivered Portfolio</b>
                      <span>Real-world enterprise client case studies</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/videos"
                    style={itemStyle('/videos')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="m10 8 6 4-6 4z" />
                      </svg>
                    </span>
                    <div>
                      <b>Video Gallery</b>
                      <span>Tech showreels, demonstrations &amp; demos</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/blog"
                    style={itemStyle('/blog')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6M16 13H8M16 17H8" />
                      </svg>
                    </span>
                    <div>
                      <b>Threat Advisories &amp; Blog</b>
                      <span>Latest cybersecurity insights &amp; updates</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>

                  <Link
                    className="dcs-item"
                    href="/faq"
                    style={itemStyle('/faq')}
                  >
                    <span className="dcs-ic">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
                      </svg>
                    </span>
                    <div>
                      <b>Knowledgebase &amp; FAQ</b>
                      <span>Answers to common corporate questions</span>
                    </div>
                    <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </li>

          {/* CONTACT */}
          <li>
            <Link
              href="/contact"
              className={`dcs-link ${isContact ? 'current' : ''}`}
              onMouseEnter={handleLinkMouseEnter}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              Contact
            </Link>
          </li>
        </ul>

        {/* Action Buttons */}
        <div className="dcs-actions">
          <a
            className="dcs-btn dcs-btn-ghost"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <FaWhatsapp className="dcs-wa-icon" size={17} />
            <span>WhatsApp</span>
          </a>

          <Link className="dcs-btn dcs-btn-main" href="/contact">
            <span className="dot" />
            Consult Security
          </Link>

          <button
            type="button"
            className={`dcs-burger ${mobileOpen ? 'active' : ''}`}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={(e) => {
              e.stopPropagation();
              setMobileOpen((prev) => !prev);
            }}
          >
            <i />
            <i />
            <i />
          </button>
        </div>

        {/* Mobile Drawer Backdrop */}
        <div
          className={`dcs-drawer-backdrop ${mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />

        {/* Mobile Drawer */}
        <nav className="dcs-drawer" aria-label="Mobile">
          <Link
            href="/"
            className="top"
            onClick={() => setMobileOpen(false)}
          >
            Home
          </Link>

          {/* Mobile Services */}
          <details open={openDetails === 'services'}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                setOpenDetails((prev) => (prev === 'services' ? null : 'services'));
              }}
            >
              Services
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="sub">
              <Link
                className="dcs-item"
                href="/services/cybersecurity-services"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/cybersecurity-services')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                  </svg>
                </span>
                <div>
                  <b>Cybersecurity Services</b>
                  <span>VAPT, SOC monitoring &amp; defense</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/web-design-development"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/web-design-development')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
                  </svg>
                </span>
                <div>
                  <b>Web Design &amp; Development</b>
                  <span>High-performance secure web systems</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/software-application-development"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/software-application-development')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="m12 2 10 5-10 5L2 7z" />
                    <path d="m2 17 10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                </span>
                <div>
                  <b>Software &amp; App Development</b>
                  <span>Bespoke enterprise software &amp; APIs</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/cloud-devops-solutions"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/cloud-devops-solutions')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M17.5 19H8a6 6 0 1 1 5.7-8H15a4.5 4.5 0 0 1 2.5 8z" />
                  </svg>
                </span>
                <div>
                  <b>Cloud &amp; DevOps Solutions</b>
                  <span>Zero-trust architecture &amp; CI/CD</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/ai-automation-chatbot-development"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/ai-automation-chatbot-development')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="4" y="8" width="16" height="12" rx="3" />
                    <path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2" />
                  </svg>
                </span>
                <div>
                  <b>AI Automation &amp; Chatbots</b>
                  <span>LLM agents &amp; workflows</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/ecommerce-development"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/ecommerce-development')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="9" cy="20" r="1.5" />
                    <circle cx="18" cy="20" r="1.5" />
                    <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6" />
                  </svg>
                </span>
                <div>
                  <b>E-Commerce Development</b>
                  <span>High-conversion online stores</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/video-editing-motion-graphics"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/video-editing-motion-graphics')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                    <path d="m16 10 6-3v10l-6-3" />
                  </svg>
                </span>
                <div>
                  <b>Video &amp; Motion Graphics</b>
                  <span>Cinematic post-production</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/services/graphic-design-branding"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/services/graphic-design-branding')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="13.5" cy="6.5" r="1" />
                    <circle cx="17.5" cy="10.5" r="1" />
                    <circle cx="8.5" cy="7.5" r="1" />
                    <circle cx="6.5" cy="12.5" r="1" />
                    <path d="M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 13.9C22 7.3 17.5 2 12 2z" />
                  </svg>
                </span>
                <div>
                  <b>Graphic Design &amp; Branding</b>
                  <span>Visual identities &amp; modern UI/UX</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-btn dcs-btn-main"
                href="/contact?type=quote&service=startup-package"
                onClick={() => setMobileOpen(false)}
                style={{ margin: '6px 12px 10px', display: 'flex', justifyContent: 'center' }}
              >
                Claim startup package
              </Link>
            </div>
          </details>

          {/* Mobile Academy */}
          <details open={openDetails === 'academy'}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                setOpenDetails((prev) => (prev === 'academy' ? null : 'academy'));
              }}
            >
              Academy
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="sub">
              {activeNavCourses.map((c) => renderCourseNavItem(c, true))}

              <Link
                className="dcs-btn dcs-btn-main"
                href="/courses"
                onClick={() => setMobileOpen(false)}
                style={{ margin: '6px 12px 10px', display: 'flex', justifyContent: 'center' }}
              >
                View all programs
              </Link>
            </div>
          </details>

          {/* Mobile Company */}
          <details open={openDetails === 'company'}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                setOpenDetails((prev) => (prev === 'company' ? null : 'company'));
              }}
            >
              Company
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="sub">
              <Link
                className="dcs-item"
                href="/about"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/about')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                  </svg>
                </span>
                <div>
                  <b>About Our Firm</b>
                  <span>Our mission, security standards &amp; leadership</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/team"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/team')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
                  </svg>
                </span>
                <div>
                  <b>Leadership &amp; Team</b>
                  <span>Certified cybersecurity architects &amp; engineers</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/team#careers"
                onClick={() => setMobileOpen(false)}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                  </svg>
                </span>
                <div>
                  <b>Careers</b>
                  <span>We’re hiring. Join our growing team</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </details>

          {/* Mobile Insights */}
          <details open={openDetails === 'insights'}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                setOpenDetails((prev) => (prev === 'insights' ? null : 'insights'));
              }}
            >
              Insights
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="sub">
              <Link
                className="dcs-item"
                href="/portfolio"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/portfolio')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                  </svg>
                </span>
                <div>
                  <b>Delivered Portfolio</b>
                  <span>Real-world client case studies</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/videos"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/videos')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="m10 8 6 4-6 4z" />
                  </svg>
                </span>
                <div>
                  <b>Video Gallery</b>
                  <span>Showreels &amp; tech demos</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/blog"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/blog')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M16 13H8M16 17H8" />
                  </svg>
                </span>
                <div>
                  <b>Threat Advisories &amp; Blog</b>
                  <span>Latest insights &amp; articles</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                className="dcs-item"
                href="/faq"
                onClick={() => setMobileOpen(false)}
                style={itemStyle('/faq')}
              >
                <span className="dcs-ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
                  </svg>
                </span>
                <div>
                  <b>Knowledgebase &amp; FAQ</b>
                  <span>Answers to common questions</span>
                </div>
                <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </details>

          <Link
            href="/contact"
            className="top"
            onClick={() => setMobileOpen(false)}
            style={itemStyle('/contact')}
          >
            <span>Contact Us</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" style={{ width: '18px', height: '18px' }}>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>

          {/* Quick Action CTAs */}
          <div className="dcs-drawer-actions">
            <a
              className="dcs-drawer-btn dcs-drawer-btn-wa"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp size={18} />
              <span>Inquire on WhatsApp</span>
            </a>
            <Link
              className="dcs-drawer-btn dcs-drawer-btn-primary"
              href="/contact"
              onClick={() => setMobileOpen(false)}
            >
              <span className="dot" />
              <span>Consult Security Team</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>

    {/* Modern App-Style Mobile Bottom Navigation Bar */}
    <nav ref={bottomNavRef} className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <div className="mobile-bottom-nav-inner">
        <Link
          href="/"
          className={`bottom-nav-item ${pathname === '/' && !mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <span className="bottom-nav-icon">
            <Home size={20} />
          </span>
          <span className="bottom-nav-label">Home</span>
          {pathname === '/' && !mobileOpen && <span className="bottom-nav-indicator" />}
        </Link>

        <Link
          href="/services"
          className={`bottom-nav-item ${(pathname === '/services' || pathname.startsWith('/services/')) && !mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <span className="bottom-nav-icon">
            <Shield size={20} />
          </span>
          <span className="bottom-nav-label">Services</span>
          {(pathname === '/services' || pathname.startsWith('/services/')) && !mobileOpen && (
            <span className="bottom-nav-indicator" />
          )}
        </Link>

        <Link
          href="/courses"
          className={`bottom-nav-item ${(pathname === '/courses' || pathname.startsWith('/courses/')) && !mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <span className="bottom-nav-icon">
            <GraduationCap size={20} />
          </span>
          <span className="bottom-nav-label">Academy</span>
          {(pathname === '/courses' || pathname.startsWith('/courses/')) && !mobileOpen && (
            <span className="bottom-nav-indicator" />
          )}
        </Link>

        <Link
          href="/contact"
          className={`bottom-nav-item ${pathname === '/contact' && !mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <span className="bottom-nav-icon">
            <Phone size={20} />
          </span>
          <span className="bottom-nav-label">Contact</span>
          {pathname === '/contact' && !mobileOpen && <span className="bottom-nav-indicator" />}
        </Link>

        <button
          type="button"
          className={`bottom-nav-item bottom-nav-menu-btn ${mobileOpen ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setMobileOpen((prev) => !prev);
          }}
          aria-label={mobileOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
          aria-expanded={mobileOpen}
        >
          <span className="bottom-nav-icon">
            {mobileOpen ? <X size={20} /> : <LayoutGrid size={20} />}
          </span>
          <span className="bottom-nav-label">{mobileOpen ? 'Close' : 'Menu'}</span>
          {mobileOpen && <span className="bottom-nav-indicator" />}
        </button>
      </div>
    </nav>
  </>
);
}
