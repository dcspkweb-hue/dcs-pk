'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';
import FloatingActions from './FloatingActions';

interface FooterProps {
  whatsappNumber?: string;
  whatsappMessage?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyAddress?: string;
  services?: Array<{ title: string; slug: string }>;
  courses?: Array<{ title: string; slug: string }>;
}

const DEFAULT_SERVICES = [
  { title: 'Cybersecurity Services', slug: 'cybersecurity-services' },
  { title: 'Web Design & Development', slug: 'web-design-development' },
  { title: 'E-commerce Development', slug: 'ecommerce-development' },
  { title: 'Software & App Development', slug: 'software-application-development' },
  { title: 'AI Automation & Chatbots', slug: 'ai-automation-chatbot-development' },
  { title: 'Cloud & DevOps', slug: 'cloud-devops-solutions' },
  { title: 'Digital Marketing & SEO', slug: 'digital-marketing-seo' },
  { title: 'Graphic Design & Branding', slug: 'graphic-design-branding' },
];

const DEFAULT_COURSES = [
  { title: 'AI Automation & Agents', slug: 'ai-automation' },
  { title: 'MERN Web Development', slug: 'web-development' },
  { title: 'Graphic Designing with AI', slug: 'graphic-designing-with-ai' },
  { title: 'Video Editing with AI', slug: 'video-editing-graphic-design' },
  { title: 'Computer Basics & Office', slug: 'computer-basics' },
];

const COMPANY_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'Projects & portfolio', href: '/portfolio' },
  { label: 'Our team', href: '/team' },
  { label: 'Blog', href: '/blog' },
  { label: 'Videos', href: '/videos' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export default function Footer({
  whatsappNumber = '923165478855',
  whatsappMessage = 'Hello Dream Cyber Security Pakistan, I have an inquiry.',
  companyEmail = 'info@dreamcybersecurity.pk',
  companyPhone = '+92 316 5478855',
  companyAddress = 'Lahore, Pakistan',
  services,
  courses,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const serviceLinks =
    Array.isArray(services) && services.length > 0
      ? services.map((s) => ({ title: s.title, slug: (s.slug || '').replace(/^\/services\/?/, '') }))
      : DEFAULT_SERVICES;
  const courseLinks =
    Array.isArray(courses) && courses.length > 0
      ? courses.map((c) => ({ title: c.title, slug: (c.slug || '').replace(/^\/courses\/?/, '') }))
      : DEFAULT_COURSES;

  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    try {
      setStatus('loading');
      setMessage('');

      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Subscription failed.');
      }

      setStatus('success');
      setMessage(data.message || 'Thanks for subscribing!');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <>
      <FloatingActions whatsappNumber={whatsappNumber} whatsappMessage={whatsappMessage} />

      <footer className="site-footer dcs-ft">
        <div className="dcs-ft-glow" aria-hidden="true" />
        <div className="container dcs-ft-inner">
          {/* CTA band */}
          <div className="dcs-ft-cta">
            <span className="dcs-ft-cta-particles" aria-hidden="true" />
            <div className="dcs-ft-cta-copy">
              <span className="dcs-ft-eyebrow">
                <ShieldCheck size={14} /> Gulberg II, Lahore · Serving all of Pakistan
              </span>
              <p className="dcs-ft-cta-title">
                Ready to secure and grow your <em>business</em>?
              </p>
              <p className="dcs-ft-cta-sub">
                Tell us what you need. We reply with a clear scope, timeline and price, usually the same day.
              </p>
            </div>
            <div className="dcs-ft-cta-actions">
              <Link href="/contact" className="dcs-ft-btn dcs-ft-btn-navy">
                Get a free consultation <ArrowRight size={16} />
              </Link>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="dcs-ft-btn dcs-ft-btn-outline">
                <FaWhatsapp size={17} /> WhatsApp us
              </a>
            </div>
          </div>

          {/* Main grid */}
          <div className="dcs-ft-grid">
            <div className="dcs-ft-brand">
              <Link href="/" className="dcs-ft-logo" aria-label="Dream Cyber Security home">
                <Image src="/logo.png" alt="" width={46} height={46} loading="lazy" />
                <span>
                  <strong>Dream Cyber Security</strong>
                  <small>Pakistan</small>
                </span>
              </Link>
              <p className="dcs-ft-desc">
                Cybersecurity, software, web and digital growth for Pakistani businesses, plus practical IT training at
                DCS Academy in Lahore.
              </p>

              <ul className="dcs-ft-contact">
                <li>
                  <MapPin size={16} />
                  <span>{companyAddress}</span>
                </li>
                <li>
                  <Phone size={16} />
                  <a href={`tel:${companyPhone.replace(/\s+/g, '')}`}>{companyPhone}</a>
                </li>
                <li>
                  <Mail size={16} />
                  <a href={`mailto:${companyEmail}`}>{companyEmail}</a>
                </li>
              </ul>

              <div className="dcs-ft-social">
                <a href="https://www.facebook.com/profile.php?id=61595891767697" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <FaFacebookF size={15} />
                </a>
                <a href="https://www.instagram.com/dreamcybersecurityltd/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <FaInstagram size={16} />
                </a>
                <a href="https://www.linkedin.com/company/dream-cyber-security-ltd/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <FaLinkedinIn size={15} />
                </a>
                <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <FaWhatsapp size={17} />
                </a>
              </div>
            </div>

            <nav className="dcs-ft-col" aria-label="Services">
              <p className="dcs-ft-heading">Services</p>
              <ul>
                {serviceLinks.map((s) => (
                  <li key={s.slug || s.title}>
                    <Link href={`/services/${s.slug}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="dcs-ft-col" aria-label="DCS Academy courses">
              <p className="dcs-ft-heading">DCS Academy</p>
              <ul>
                {courseLinks.map((c) => (
                  <li key={c.slug || c.title}>
                    <Link href={`/courses/${c.slug}`}>{c.title}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/courses" className="dcs-ft-more">
                    All courses <ArrowUpRight size={14} />
                  </Link>
                </li>
              </ul>
            </nav>

            <nav className="dcs-ft-col" aria-label="Company">
              <p className="dcs-ft-heading">Company</p>
              <ul>
                {COMPANY_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="dcs-ft-col dcs-ft-news">
              <p className="dcs-ft-heading">Newsletter</p>
              <p className="dcs-ft-news-sub">Security tips, tech guides and new course batches. No spam.</p>
              <form className="dcs-ft-form" onSubmit={handleSubscribe}>
                <label htmlFor="dcs-ft-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="dcs-ft-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  disabled={status === 'loading'}
                />
                <button type="submit" disabled={status === 'loading'} aria-label="Subscribe">
                  {status === 'loading' ? '…' : <ArrowRight size={17} />}
                </button>
              </form>
              {message && (
                <p className={`dcs-ft-status is-${status}`} role="status">
                  {status === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  <span>{message}</span>
                </p>
              )}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="dcs-ft-bottom">
            <p>&copy; {new Date().getFullYear()} Dream Cyber Security Pakistan. All rights reserved.</p>
            <div className="dcs-ft-legal">
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms of Service</Link>
              <Link href="/sitemap.xml" prefetch={false}>
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
