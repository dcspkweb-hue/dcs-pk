import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/data';
import { getCanonicalUrl, seoTitle } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.terms_meta_title || 'Terms and Conditions | Dream Cyber Security Pakistan';
  return {
    title: { absolute: seoTitle(title) },
    description:
      settings.terms_meta_description ||
      'Terms and conditions for using the Dream Cyber Security Pakistan website, services, security testing engagements and training courses in Lahore.',
    keywords: settings.terms_meta_keywords || 'terms and conditions, terms of service, dream cyber security pakistan, legal policy',
    alternates: {
      canonical: getCanonicalUrl('/terms'),
    },
  };
}

const LAST_UPDATED = '30 December 2026';
const CONTACT_EMAIL = 'dcsltd.pk@gmail.com';

const HEAD = '#ffffff';
const TEXT = 'var(--text-muted)';
const GOLD = '#f9ac43';

const h2Style: React.CSSProperties = {
  color: HEAD,
  fontSize: '1.45rem',
  lineHeight: 1.3,
  margin: '0 0 0.75rem',
};

const listStyle: React.CSSProperties = {
  margin: '0.5rem 0 0',
  paddingLeft: '1.25rem',
  listStyle: 'disc',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
};

type Section = { id: string; title: string; body: React.ReactNode };

const SECTIONS: Section[] = [
  {
    id: 'acceptance',
    title: 'Acceptance of these terms',
    body: (
      <>
        <p>
          These Terms and Conditions apply to your use of this website and to any enquiry, service or course you
          arrange with <strong>Dream Cyber Security Pakistan</strong> (&quot;DCS&quot;, &quot;we&quot;, &quot;us&quot;). By using this
          website you agree to these terms. If you do not agree, please do not use the website.
        </p>
        <p>
          Where you sign a separate proposal, contract, statement of work or enrolment form with us, that document
          governs the engagement. If it conflicts with these terms, the signed document takes priority.
        </p>
      </>
    ),
  },
  {
    id: 'website-use',
    title: 'Using this website',
    body: (
      <>
        <p>You may browse this website and contact us for lawful purposes. You agree not to:</p>
        <ul style={listStyle}>
          <li>scan, probe, attack or test the security of this website or its servers without our written permission;</li>
          <li>try to gain unauthorised access to the admin area, database or any account;</li>
          <li>send spam, malware or false information through our forms, email or WhatsApp;</li>
          <li>copy or scrape the website content in bulk, or present it as your own.</li>
        </ul>
        <p>We may block access or remove submissions that break these rules.</p>
      </>
    ),
  },
  {
    id: 'services',
    title: 'Services, quotes and proposals',
    body: (
      <>
        <p>
          Descriptions of services, packages, timelines and prices on this website are for general information. They
          are not a binding offer. The exact scope, deliverables, timeline and fee for any project are confirmed in a
          written quote or proposal that both sides accept.
        </p>
        <p>
          Timelines depend on you providing content, access, approvals and feedback on time. Work outside the agreed
          scope is treated as a change request and may need a revised quote.
        </p>
      </>
    ),
  },
  {
    id: 'security-testing',
    title: 'Security testing and authorisation',
    body: (
      <>
        <p>
          Penetration testing, vulnerability assessment and similar security work is only carried out with written
          authorisation from the owner of the systems being tested. Before testing starts, the scope, targets, dates
          and testing methods are agreed in writing.
        </p>
        <p>
          You confirm that you own, or are authorised to approve testing of, every system you ask us to test. We will
          not test systems outside the agreed scope. Findings and reports are shared only with the client contacts named
          in the engagement.
        </p>
      </>
    ),
  },
  {
    id: 'courses',
    title: 'Courses and training',
    body: (
      <>
        <p>
          Course details on this website, including outlines, duration and schedules, may change. Fees, batch dates and
          any refund conditions are confirmed at the time of enrolment.
        </p>
        <p>
          Cyber security skills taught in our courses must be used only for legal and ethical purposes. Students must not
          use what they learn to access or attack any system without permission, which is an offence under the
          Prevention of Electronic Crimes Act, 2016 (PECA). We may remove a student from a course for misuse,
          harassment or disrupting classes.
        </p>
        <p>Course material is for the personal use of enrolled students and may not be resold or shared publicly.</p>
      </>
    ),
  },
  {
    id: 'payments',
    title: 'Payments',
    body: (
      <p>
        No payments are taken on this website. Payment terms, methods and due dates are stated on your quote, invoice
        or enrolment form. We may pause work or access to a course if agreed payments are overdue.
      </p>
    ),
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality',
    body: (
      <p>
        We treat information you share with us about your business, systems and data as confidential, and use it only
        to deliver the agreed work. Where needed, we sign a mutual non-disclosure agreement (NDA) before an engagement
        starts.
      </p>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual property',
    body: (
      <>
        <p>
          The content of this website, including text, graphics, logos, course material and code, belongs to Dream Cyber
          Security Pakistan or its licensors and may not be copied without our permission.
        </p>
        <p>
          Ownership of work we create for a client, such as designs, websites, software and videos, passes to the
          client as set out in the project agreement, normally once the project has been paid for in full. We may keep
          our own tools, templates and know-how, and may mention the project in our portfolio unless you ask us not to.
        </p>
      </>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party links and platforms',
    body: (
      <p>
        This website links to or embeds third-party platforms such as WhatsApp, YouTube and social media. Their own
        terms and privacy policies apply when you use them, and we are not responsible for their content or
        availability.
      </p>
    ),
  },
  {
    id: 'disclaimer',
    title: 'Disclaimer',
    body: (
      <p>
        We work to keep the information on this website accurate and up to date, but it is provided &quot;as is&quot;
        without any warranty. No security service can guarantee that a system will never be breached; our work reduces
        risk based on the agreed scope and the information available at the time.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <p>
        To the extent permitted by law, we are not liable for indirect or consequential loss, such as loss of profit,
        data or business, arising from use of this website. For paid work, our liability is limited as set out in the
        project agreement and in any case will not exceed the fees paid for that work.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Privacy',
    body: (
      <p>
        How we collect and use the information you send us is explained in our{' '}
        <Link href="/privacy" style={{ color: GOLD, fontWeight: 600 }}>
          Privacy Policy
        </Link>
        .
      </p>
    ),
  },
  {
    id: 'governing-law',
    title: 'Governing law',
    body: (
      <p>
        These terms are governed by the laws of Pakistan. Any dispute will first be discussed in good faith; if it
        cannot be resolved, the courts at Lahore will have jurisdiction.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms from time to time. The date at the top of this page shows the latest version.
        Continuing to use the website after a change means you accept the updated terms.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        For questions about these terms, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: GOLD, fontWeight: 600 }}>
          {CONTACT_EMAIL}
        </a>{' '}
        or use our{' '}
        <Link href="/contact" style={{ color: GOLD, fontWeight: 600 }}>
          contact page
        </Link>
        . Dream Cyber Security Pakistan, Gulberg II, Lahore.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <section className="section" style={{ paddingTop: '4rem' }}>
      <div className="container" style={{ maxWidth: '860px' }}>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 2.6rem)', marginBottom: '0.75rem', color: HEAD }}>
          Terms and Conditions
        </h1>
        <p style={{ color: TEXT, fontSize: '0.95rem', marginBottom: '2rem' }}>
          Last updated: <strong style={{ color: HEAD }}>{LAST_UPDATED}</strong>
        </p>

        <nav
          aria-label="On this page"
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(249, 172, 67, 0.3)',
            borderRadius: '18px',
            padding: '1.25rem 1.5rem',
            marginBottom: '2.5rem',
          }}
        >
          <p style={{ color: HEAD, fontWeight: 700, margin: '0 0 0.6rem' }}>On this page</p>
          <ol
            style={{
              margin: 0,
              paddingLeft: '1.25rem',
              listStyle: 'decimal',
              columns: '2 220px',
              columnGap: '2rem',
              color: TEXT,
              lineHeight: 1.9,
            }}
          >
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} style={{ color: TEXT }}>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div
          style={{
            color: TEXT,
            fontSize: '1.05rem',
            lineHeight: 1.85,
            display: 'flex',
            flexDirection: 'column',
            gap: '2.25rem',
          }}
        >
          {SECTIONS.map((s, i) => (
            <div key={s.id} id={s.id} style={{ scrollMarginTop: '110px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h2 style={h2Style}>
                <span style={{ color: GOLD }}>{i + 1}.</span> {s.title}
              </h2>
              {s.body}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
