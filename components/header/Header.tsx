'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Home, Shield, GraduationCap, Phone, LayoutGrid, X } from 'lucide-react';
import { pagesFont } from '@/components/pages/fonts';
import MegaPanel, { Arrow, type PanelCard } from './MegaPanel';
import {
  ACADEMY_STRIP,
  COMPANY_MENU,
  FALLBACK_NAV_COURSES,
  INSIGHTS_MENU,
  SERVICES_MENU,
  SERVICE_ITEMS,
  TOP_ITEMS,
  courseItem,
  sectionOf,
  type MenuItem,
  type MenuKey,
  type NavCourse,
} from './menu-data';
import './header.css';

export interface HeaderProps {
  siteName?: string;
  whatsappNumber?: string;
  courses?: any[];
}

const OPEN_DELAY = 80;
/** Moving from one open menu's button over another one: wait a little longer, so a diagonal
    path to the panel does not switch menus */
const SWITCH_DELAY = 160;
const CLOSE_DELAY = 180;

const Chevron = () => (
  <svg aria-hidden="true" className="dh-ch" viewBox="0 0 24 24">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const toCards = (items: MenuItem[], withText = true): PanelCard[] =>
  items.map((s) => ({
    key: s.href,
    drawing: s.drawing,
    tone: s.tone,
    title: withText ? s.title : undefined,
    text: withText ? s.text : undefined,
  }));

const SERVICE_CARDS_LIST = toCards(SERVICE_ITEMS);
const COMPANY_CARDS = toCards(COMPANY_MENU.items, false);
const INSIGHTS_CARDS = toCards(INSIGHTS_MENU.items, false);

export default function Header({
  siteName = 'Dream Cyber Security Pakistan',
  whatsappNumber = '923165478855',
  courses,
}: HeaderProps) {
  // Courses from the database in their current order; the fallback has titles and links only
  const navCourses: NavCourse[] = (
    Array.isArray(courses) && courses.length > 0 ? (courses as NavCourse[]) : FALLBACK_NAV_COURSES
  ).filter((c) => c && c.slug && c.status !== 'inactive');
  const courseItems = navCourses.map(courseItem);
  const courseCards = toCards(courseItems);
  // month bars: as many as the longest course, at least three
  const barCount = Math.min(Math.max(3, ...navCourses.map((c) => c.months || 0)), 6);
  const pathname = usePathname() || '';
  const section = sectionOf(pathname);
  const cleanPath = pathname.replace(/\/$/, '') || '/';

  const [open, setOpen] = useState<MenuKey | null>(null);
  const [cards, setCards] = useState<Record<MenuKey, number>>({ services: 0, academy: 0, company: 0, insights: 0 });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const topRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef<MenuKey | null>(null);
  /** How the open menu was opened: a hover-opened menu is not closed by the click that follows */
  const openedBy = useRef<'hover' | 'click' | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttons = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});

  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = closeTimer.current = null;
  };

  const show = useCallback((key: MenuKey | null, by: 'hover' | 'click' | null = null) => {
    if (key && key !== openRef.current) {
      // each menu starts on its first card
      setCards((c) => ({ ...c, [key]: 0 }));
    }
    openRef.current = key;
    openedBy.current = key ? by : null;
    setOpen(key);
  }, []);

  // Close every menu on route change
  useEffect(() => {
    clearTimers();
    show(null);
    setMobileOpen(false);
  }, [pathname, show]);

  useEffect(() => () => clearTimers(), []);

  // Bar state on scroll: passive, and state changes only when the bar changes
  useEffect(() => {
    let state = window.scrollY > 20;
    setScrolled(state);
    const onScroll = () => {
      const next = window.scrollY > 20;
      if (next !== state) {
        state = next;
        setScrolled(next);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes and returns focus to the button; a tap or click outside the header closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const key = openRef.current;
      clearTimers();
      show(null);
      if (key) buttons.current[key]?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (topRef.current && !topRef.current.contains(e.target as Node)) {
        clearTimers();
        show(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, show]);

  /* ---------- mouse ---------- */
  const onTriggerEnter = (e: React.PointerEvent, key: MenuKey) => {
    if (e.pointerType !== 'mouse') return;
    clearTimers();
    if (openRef.current === key) return;
    const delay = openRef.current ? SWITCH_DELAY : OPEN_DELAY;
    openTimer.current = setTimeout(() => show(key, 'hover'), delay);
  };
  const onTriggerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    // crossing a button on the way to the panel does not switch menus
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = null;
  };
  const onPlainLinkEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !openRef.current) return;
    clearTimers();
    openTimer.current = setTimeout(() => show(null), SWITCH_DELAY);
  };
  const onTopEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const onTopLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimers();
    if (openRef.current) closeTimer.current = setTimeout(() => show(null), CLOSE_DELAY);
  };

  /* ---------- click, tap, Enter, Space ---------- */
  const onTriggerClick = (key: MenuKey) => {
    clearTimers();
    if (openRef.current === key) {
      // the click that follows a hover-open keeps the menu open
      if (openedBy.current === 'hover') openedBy.current = 'click';
      else show(null);
    } else {
      show(key, 'click');
    }
  };

  // The menu closes when keyboard focus leaves the header
  const onTopBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && topRef.current && !topRef.current.contains(next)) {
      clearTimers();
      show(null);
    }
  };

  // Hover or focus on a link shows its card; the last one stays
  const pickCard = (key: MenuKey) => (e: React.SyntheticEvent) => {
    const el = (e.target as Element).closest?.('[data-card]') as HTMLElement | null;
    if (!el) return;
    const i = Number(el.dataset.card);
    setCards((c) => (c[key] === i ? c : { ...c, [key]: i }));
  };

  const closeAll = () => {
    clearTimers();
    show(null);
    setMobileOpen(false);
  };

  const cur = (href: string) => (!/[?#]/.test(href) && cleanPath === href ? ('page' as const) : undefined);
  const on = (href: string, key: MenuKey) => (cards[key] === idx(href) ? ' on' : '');
  const idx = (href: string) => SERVICE_ITEMS.findIndex((s) => s.href === href);
  const onI = (key: MenuKey, i: number) => (cards[key] === i ? ' on' : '');

  // Large links with their line (Company, Insights)
  const bigLinks = (key: MenuKey, items: MenuItem[]) => (
    <div className="dh-bg" onPointerOver={pickCard(key)} onFocus={pickCard(key)} onClick={closeAll}>
      {items.map((it, i) => (
        <Link key={it.href} className={`dh-big${onI(key, i)}`} href={it.href} data-card={i} aria-current={cur(it.href)}>
          <span>
            <b>{it.title}</b>
            <span>{it.lead}</span>
          </span>
          <Arrow />
        </Link>
      ))}
    </div>
  );

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '') || '923165478855'}`;

  return (
    <>
      <header
        id="dcsHeader"
        className={`dcs-header ${pagesFont.variable}${scrolled ? ' scrolled' : ''}${mobileOpen ? ' menu-open' : ''}${open ? ' dh-open' : ''}`}
      >
        <div
          ref={topRef}
          className="dh-top"
          onPointerEnter={onTopEnter}
          onPointerLeave={onTopLeave}
          onBlur={onTopBlur}
        >
          <div className="dh-bar">
            <div className="dh-w dh-hb">
              <Link href="/" className="dh-lg" aria-label={`${siteName} — Home`} onClick={closeAll}>
                <Image src="/logo.png" alt="" width={44} height={44} priority />
                <span>DREAM CYBER SECURITY</span>
              </Link>

              <nav className="dh-nav" aria-label="Main">
                <ul className="dh-nv">
                  {TOP_ITEMS.map((t) =>
                    t.kind === 'link' ? (
                      <li key={t.href}>
                        <Link
                          href={t.href}
                          className={`dh-nl${section === (t.href === '/' ? 'home' : 'contact') ? ' dh-cur' : ''}`}
                          aria-current={cur(t.href)}
                          onPointerEnter={onPlainLinkEnter}
                          onClick={closeAll}
                        >
                          {t.label}
                        </Link>
                      </li>
                    ) : (
                      <li key={t.key}>
                        <button
                          type="button"
                          ref={(el) => {
                            buttons.current[t.key] = el;
                          }}
                          className={`dh-nl${open === t.key ? ' on' : ''}${section === t.key ? ' dh-cur' : ''}`}
                          aria-expanded={open === t.key}
                          aria-controls={`m-${t.key}`}
                          onPointerEnter={(e) => onTriggerEnter(e, t.key)}
                          onPointerLeave={onTriggerLeave}
                          onClick={() => onTriggerClick(t.key)}
                        >
                          {t.label}
                          <Chevron />
                        </button>
                      </li>
                    )
                  )}
                </ul>
              </nav>

              <div className="dh-ac">
                <a className="dh-wa" href={waHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
                <Link className="dh-cb" href="/contact" onClick={closeAll}>
                  Consult Security
                </Link>
                <button
                  type="button"
                  className="dh-burger"
                  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen((v) => !v)}
                >
                  <i />
                  <i />
                  <i />
                </button>
              </div>
            </div>
          </div>

          {/* SERVICES */}
          <MegaPanel
            id="m-services"
            label="Services"
            open={open === 'services'}
            cards={SERVICE_CARDS_LIST}
            active={cards.services}
            strip={SERVICES_MENU.strip}
          >
            <div onPointerOver={pickCard('services')} onFocus={pickCard('services')} onClick={closeAll}>
              <Link
                className={`dh-big${on(SERVICES_MENU.feature.href, 'services')}`}
                href={SERVICES_MENU.feature.href}
                data-card={0}
                aria-current={cur(SERVICES_MENU.feature.href)}
              >
                <span>
                  <b>{SERVICES_MENU.feature.title}</b>
                  <span>{SERVICES_MENU.feature.lead}</span>
                </span>
                <Arrow />
              </Link>
              <div className="dh-two">
                {SERVICES_MENU.groups.map((g) => (
                  <div key={g.title}>
                    <p className="dh-gt">
                      {g.title} <span>{g.sub}</span>
                    </p>
                    {g.items.map((s) => (
                      <Link
                        key={s.href}
                        className={`dh-rw${on(s.href, 'services')}`}
                        href={s.href}
                        data-card={idx(s.href)}
                        aria-current={cur(s.href)}
                      >
                        <b>{s.title}</b>
                        <Arrow />
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </MegaPanel>

          {/* ACADEMY: courses from the database, in their current order */}
          <MegaPanel
            id="m-academy"
            label="Academy"
            open={open === 'academy'}
            cards={courseCards}
            active={cards.academy}
            strip={ACADEMY_STRIP}
          >
            <div
              className={`dh-ct${navCourses.length > 8 ? ' dh-2c' : ''}`}
              onPointerOver={pickCard('academy')}
              onFocus={pickCard('academy')}
              onClick={closeAll}
            >
              {navCourses.map((c, i) => (
                <Link
                  key={c.slug}
                  className={`dh-cw${onI('academy', i)}`}
                  href={courseItems[i].href}
                  data-card={i}
                  aria-current={cur(courseItems[i].href)}
                >
                  <b>{c.title}</b>
                  <span className="dh-du">
                    {c.months ? (
                      <span className="dh-mo" aria-hidden="true">
                        {Array.from({ length: barCount }, (_, k) => (
                          <i key={k} className={k < (c.months || 0) ? 'y' : undefined} />
                        ))}
                      </span>
                    ) : null}
                    {c.length}
                  </span>
                  <span className="dh-fe">{c.feeShort}</span>
                  <Arrow />
                </Link>
              ))}
            </div>
          </MegaPanel>

          {/* COMPANY */}
          <MegaPanel
            id="m-company"
            label="Company"
            open={open === 'company'}
            cards={COMPANY_CARDS}
            active={cards.company}
            strip={COMPANY_MENU.strip}
          >
            {bigLinks('company', COMPANY_MENU.items)}
          </MegaPanel>

          {/* INSIGHTS */}
          <MegaPanel
            id="m-insights"
            label="Insights"
            open={open === 'insights'}
            cards={INSIGHTS_CARDS}
            active={cards.insights}
            strip={INSIGHTS_MENU.strip}
          >
            {bigLinks('insights', INSIGHTS_MENU.items)}
          </MegaPanel>
        </div>

        <div className={`dh-dim${open ? ' on' : ''}`} aria-hidden="true" />
      </header>

      {/* Mobile bottom navigation: unchanged */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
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
            <span className="bottom-nav-icon">{mobileOpen ? <X size={20} /> : <LayoutGrid size={20} />}</span>
            <span className="bottom-nav-label">{mobileOpen ? 'Close' : 'Menu'}</span>
            {mobileOpen && <span className="bottom-nav-indicator" />}
          </button>
        </div>
      </nav>
    </>
  );
}
