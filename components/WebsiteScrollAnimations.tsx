'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function WebsiteScrollAnimations() {
  const pathname = usePathname();
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Card slide-in and section stacking stay on the homepage only.
    // Inner pages keep their layout and show content immediately.
    if (pathname !== '/') {
      return;
    }

    // Check reduced motion preference
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isDestroyed = false;
    let scrollRafId: number | null = null;
    let cardObserver: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    // Smooth ease-out cubic function matching the video's natural deceleration
    const easeOutCubic = (x: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

    // ========================================================
    // 1. PAGE SCROLL ANIMATION (Layered Section Stacking)
    // ========================================================
    const setupPageScrollAnimation = () => {
      if (prefersReducedMotion) return () => { };

      const main = document.querySelector('main') || document.body;

      // Select all content sections across the page (Hero sections and footer remain in normal document flow)
      const directSections = Array.from(
        main.querySelectorAll<HTMLElement>('section.section, section.dcs-stacked-section, section.cyber-wheel-track')
      ).filter((sec) => {
        return (
          !sec.parentElement?.closest('section') &&
          !sec.classList.contains('hero-section') &&
          !sec.classList.contains('dcs-section-hero') &&
          !sec.classList.contains('dcs-hero-section')
        );
      });

      const allSections = [...directSections];

      if (allSections.length <= 1) return () => { };

      let stickyApplied = false;
      let resizeObserver: ResizeObserver | null = null;
      let stickyRafId: number | null = null;

      // Batch all reads before writes; skip redundant DOM mutations on mobile/tablet (<=992px uses natural flow)
      const updateStickyTops = () => {
        const isMobileOrTablet = window.innerWidth <= 992;

        if (isMobileOrTablet) {
          if (!stickyApplied) return;
          stickyApplied = false;
          allSections.forEach((sec) => {
            sec.style.position = '';
            sec.style.top = '';
            sec.style.transform = '';
            sec.style.opacity = '';
            sec.style.visibility = '';
            sec.style.filter = '';
            sec.style.pointerEvents = '';
            sec.style.zIndex = '';
            sec.classList.remove('layered-scroll-section', 'layered-covering-section');
          });
          const footer = document.querySelector<HTMLElement>('footer.site-footer');
          if (footer) {
            footer.style.position = '';
            footer.style.top = '';
            footer.style.zIndex = '';
            footer.classList.remove('layered-covering-section');
          }
          return;
        }

        const vh = window.innerHeight;
        const heroes = main.querySelectorAll<HTMLElement>(
          'section.hero-section, section.dcs-section-hero, section.dcs-hero-section'
        );
        const sectionHeights = allSections.map((sec) =>
          sec.classList.contains('cyber-wheel-track') ? 0 : sec.offsetHeight
        );
        const footer = document.querySelector<HTMLElement>('footer.site-footer');

        if (!stickyApplied) {
          stickyApplied = true;
          allSections.forEach((sec, idx) => {
            sec.classList.add('layered-scroll-section');
            const z = 10 + idx * 5;
            sec.style.setProperty('--layer-index', String(z));
            sec.style.zIndex = String(z);
            if (idx > 0) {
              sec.classList.add('layered-covering-section');
            }
          });
        }

        // Hero sections across all pages are strictly relative in normal document flow so they remain 100% visible on load
        heroes.forEach((hero) => {
          hero.style.position = 'relative';
          hero.style.top = 'auto';
          hero.style.zIndex = '1';
        });

        allSections.forEach((sec, idx) => {
          if (sec.classList.contains('cyber-wheel-track')) {
            sec.style.position = 'relative';
            sec.style.top = 'auto';
          } else {
            sec.style.position = 'sticky';
            const secH = sectionHeights[idx];
            sec.style.top = secH > vh ? `${vh - secH}px` : '0px';
          }
        });

        // Footer is NEVER sticky — it rests naturally at the bottom of the page
        if (footer) {
          footer.style.position = 'relative';
          footer.style.top = 'auto';
          footer.style.zIndex = String(10 + allSections.length * 5);
          footer.classList.add('layered-covering-section');
        }
      };

      const scheduleStickyUpdate = () => {
        if (stickyRafId !== null) return;
        stickyRafId = requestAnimationFrame(() => {
          stickyRafId = null;
          updateStickyTops();
        });
      };

      scheduleStickyUpdate();

      window.addEventListener('resize', scheduleStickyUpdate, { passive: true });

      // ResizeObserver only needed on desktop viewports where sticky top offsets depend on section heights
      if (typeof ResizeObserver !== 'undefined' && window.innerWidth > 992) {
        resizeObserver = new ResizeObserver(scheduleStickyUpdate);
        allSections.forEach((sec) => {
          resizeObserver?.observe(sec);
        });
      }

      // Event listener for <details> toggle events (modules and FAQs) across the page
      const onToggle = () => {
        if (window.innerWidth > 992) scheduleStickyUpdate();
      };
      main.addEventListener('toggle', onToggle, true);

      // Secondary check on desktop after web fonts and late images settle
      const settleTimer = window.innerWidth > 992 ? setTimeout(scheduleStickyUpdate, 600) : null;

      return () => {
        if (settleTimer !== null) clearTimeout(settleTimer);
        if (stickyRafId !== null) cancelAnimationFrame(stickyRafId);
        window.removeEventListener('resize', scheduleStickyUpdate);
        main.removeEventListener('toggle', onToggle, true);
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        }
        allSections.forEach((sec) => {
          sec.style.position = '';
          sec.style.top = '';
          sec.style.transform = '';
          sec.style.opacity = '';
          sec.style.visibility = '';
          sec.style.pointerEvents = '';
          sec.style.filter = '';
          sec.style.boxShadow = '';
          sec.style.zIndex = '';
          sec.classList.remove('layered-scroll-section', 'layered-covering-section');
        });
        const footer = document.querySelector<HTMLElement>('footer.site-footer');
        if (footer) {
          footer.style.position = '';
          footer.style.top = '';
          footer.style.zIndex = '';
          footer.classList.remove('layered-covering-section');
        }
      };
    };

    // ========================================================
    // 2. CARD ENTRANCE ANIMATION (Directional & Staggered)
    // Replicating the video: Left from left, Right from right,
    // Center scales up + fade-in, sequential stagger delays
    // ========================================================
    const setupCardEntranceAnimation = () => {
      const cardNodes = Array.from(
        document.querySelectorAll<HTMLElement>(
          '.card, .stat-item, .video-card-compact, .svc, .course-card, .crs-card, .team-card, .post-card, .faq-card, .map-card, .desk-card, .step, .why-card'
        )
      ).filter((el) => {
        return (
          !el.classList.contains('rv') &&
          !el.closest('.mega-dropdown-menu') &&
          !el.closest('.mobile-drawer') &&
          !el.closest('.cyber-wheel-track')
        );
      });

      if (cardNodes.length === 0) return () => { };

      if (prefersReducedMotion) {
        cardNodes.forEach((card) => {
          card.classList.add('card-animate-settled');
        });
        return () => { };
      }

      const isMobile = window.innerWidth <= 992;

      // Group cards by parent container
      const containerGroups = new Map<HTMLElement, HTMLElement[]>();
      cardNodes.forEach((card) => {
        const parent = (card.parentElement as HTMLElement) || document.body;
        if (!containerGroups.has(parent)) {
          containerGroups.set(parent, []);
        }
        containerGroups.get(parent)!.push(card);
      });

      // Classify each card: Left, Center, or Right
      containerGroups.forEach((cards, parent) => {
        const hasGrid3 = parent.classList.contains('grid-3');
        const hasGrid2 = parent.classList.contains('grid-2');
        const hasGrid4 = parent.classList.contains('grid-4') || parent.closest('.stats-bar') !== null;

        cards.forEach((card, idx) => {
          let position: 'left' | 'center' | 'right' = 'center';

          if (isMobile) {
            // Single column on mobile -> center scale up
            position = 'center';
          } else if (hasGrid3) {
            // 3-column grid (e.g. Services, Features, Blog, Pricing in video)
            const col = idx % 3;
            if (col === 0) position = 'left';
            else if (col === 1) position = 'center';
            else position = 'right';
          } else if (hasGrid2) {
            // 2-column grid (e.g. Academy, Portfolio, Contact)
            const col = idx % 2;
            position = col === 0 ? 'left' : 'right';
          } else if (hasGrid4) {
            // 4-column grid (e.g. Stats bar)
            const col = idx % 4;
            if (col === 0) position = 'left';
            else if (col === 1 || col === 2) position = 'center';
            else position = 'right';
          } else {
            // Fallback: single card or custom container
            if (cards.length === 1) {
              position = 'center';
            } else {
              const col = idx % 3;
              if (col === 0) position = 'left';
              else if (col === 1) position = 'center';
              else position = 'right';
            }
          }

          // Staggered timing matching video: ~130ms between cards in row + 80ms per row
          const colIndex = hasGrid3 ? idx % 3 : hasGrid2 ? idx % 2 : idx % 4;
          const rowIndex = Math.floor(idx / (hasGrid3 ? 3 : hasGrid2 ? 2 : 4));
          const staggerDelay = colIndex * 130 + rowIndex * 80;

          card.setAttribute('data-card-pos', position);
          card.classList.add('card-animate-init', `card-pos-${position}`);
          card.style.setProperty('--card-stagger-delay', `${staggerDelay}ms`);
          card.style.transitionDelay = `${staggerDelay}ms`;
        });
      });

      // Intersection Observer to trigger entrance animation when cards enter viewport
      cardObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const card = entry.target as HTMLElement;
              card.classList.add('card-in-view');
              cardObserver?.unobserve(card);

              // After entrance animation completes, settle so native hover translateY(-5px) works flawlessly
              const delayAttr = card.style.transitionDelay || '0ms';
              const delayMs = parseInt(delayAttr, 10) || 0;
              setTimeout(() => {
                if (!isDestroyed) {
                  card.classList.remove('card-animate-init');
                  card.classList.add('card-animate-settled');
                  card.style.transitionDelay = '';
                  card.style.willChange = 'auto';
                }
              }, 850 + delayMs);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -20px 0px',
        }
      );

      cardNodes.forEach((card) => {
        cardObserver?.observe(card);
      });

      return () => {
        if (cardObserver) {
          cardObserver.disconnect();
          cardObserver = null;
        }
        cardNodes.forEach((card) => {
          card.classList.remove(
            'card-animate-init',
            'card-in-view',
            'card-animate-settled',
            'card-pos-left',
            'card-pos-center',
            'card-pos-right'
          );
          card.style.transitionDelay = '';
          card.removeAttribute('data-card-pos');
        });
      };
    };

    // Initialize card entrance animation safely (sticky section stacking disabled across project)
    const init = () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }

      let cleanupCards: (() => void) | undefined;

      try {
        cleanupCards = setupCardEntranceAnimation();
      } catch (err) {
        console.warn('Card entrance animation error:', err);
      }

      cleanupRef.current = () => {
        if (cleanupCards) cleanupCards();
      };
    };

    // If initial intro is active on home page, wait until it completes
    if (
      document.documentElement.classList.contains('intro-active') ||
      document.body.classList.contains('intro-active')
    ) {
      mutationObserver = new MutationObserver(() => {
        if (
          !document.documentElement.classList.contains('intro-active') &&
          !document.body.classList.contains('intro-active')
        ) {
          mutationObserver?.disconnect();
          mutationObserver = null;
          setTimeout(init, 120);
        }
      });

      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
      mutationObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      });

      const timer = setTimeout(init, 2600);
      return () => {
        clearTimeout(timer);
        mutationObserver?.disconnect();
        if (cleanupRef.current) cleanupRef.current();
      };
    } else {
      init();
    }

    return () => {
      isDestroyed = true;
      mutationObserver?.disconnect();
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [pathname]);

  return null;
}
