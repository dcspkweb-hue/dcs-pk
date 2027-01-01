'use client';

import { useRef, useState, type FormEvent } from 'react';

interface InquiryFormProps {
  /** quote: services pages. admission: academy pages. */
  variant: 'quote' | 'admission';
  /** Services or courses to choose from, taken from the data */
  options: string[];
  /** Preselected option on a detail page */
  selected?: string;
  /** Admission only: how the student can attend, e.g. "Onsite in Gulberg II", "Live online" */
  attendOptions?: string[];
  /** The page's WhatsApp link, offered when sending fails */
  whatsappHref: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

const COPY = {
  quote: {
    itemLabel: 'Service you need',
    messageLabel: 'What do you need?',
    placeholder: 'For example: test our online store before launch',
    button: 'Get a quote',
    done: 'We reply within 2–4 business hours.',
  },
  admission: {
    itemLabel: 'Course',
    messageLabel: 'Your question',
    placeholder: 'For example: when does the next batch start?',
    button: 'Submit admission inquiry',
    done: 'Our admissions desk will contact you with the next batch details.',
  },
};

/**
 * Inquiry form for the services and academy pages. Sends to the existing POST /api/inquiries.
 * Success is shown only when the API answers with success; on an error everything typed is kept.
 */
export default function InquiryForm({ variant, options, selected, attendOptions = [], whatsappHref }: InquiryFormProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const okRef = useRef<HTMLDivElement>(null);
  const t = COPY[variant];
  const admission = variant === 'admission';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) || '').trim();
    const item = get('item');
    const question = get('message');
    // The API needs a message; in the admission form the question is optional, so it always starts with the attendance choice
    const message = admission
      ? [get('attend') ? `Attend: ${get('attend')}` : `Admission inquiry: ${item}`, question].filter(Boolean).join('\n\n')
      : question;

    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: get('name'),
          email: get('email'),
          phone: get('phone'),
          subject: admission ? `[Admission] ${item}` : `[Quote] ${item}`,
          message,
          inquiry_type: admission ? 'course_inquiry' : 'quote',
          target_name: item,
          website_hp: get('website_hp'),
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setStatus('sent');
        requestAnimationFrame(() => okRef.current?.focus());
        return;
      }
      setError(json?.error || 'We could not send your inquiry. Please try again.');
      setStatus('error');
    } catch {
      setError('We could not reach our server. Check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="fc">
        <div className="ok" role="status" tabIndex={-1} ref={okRef}>
          <i>
            <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#9A5508" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13l5 5L20 7" />
            </svg>
          </i>
          <b>Thank you. We have your inquiry.</b>
          <p>{t.done}</p>
        </div>
      </div>
    );
  }

  const sending = status === 'sending';
  const hasAttend = admission && attendOptions.length > 0;

  return (
    <div className="fc">
      <form method="post" onSubmit={onSubmit} aria-busy={sending}>
        <div>
          <label htmlFor="f-name">Your name</label>
          <input id="f-name" name="name" type="text" autoComplete="name" required maxLength={100} />
        </div>
        <div>
          <label htmlFor="f-phone">WhatsApp number</label>
          <input id="f-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={30} placeholder="03XX XXXXXXX" />
        </div>
        <div className="full">
          <label htmlFor="f-email">Email</label>
          <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={100} />
        </div>
        <div className={hasAttend ? undefined : 'full'}>
          <label htmlFor="f-item">{t.itemLabel}</label>
          <select id="f-item" name="item" required defaultValue={selected && options.includes(selected) ? selected : ''}>
            <option value="" disabled>
              Choose one
            </option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        {hasAttend && (
          <div>
            <label htmlFor="f-mode">How will you attend?</label>
            <select id="f-mode" name="attend" defaultValue={attendOptions[0]}>
              {attendOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="full">
          <label htmlFor="f-msg">
            {t.messageLabel}
            {admission && <span> (optional)</span>}
          </label>
          <textarea id="f-msg" name="message" required={!admission} maxLength={4800} placeholder={t.placeholder} />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="f-website">Website</label>
          <input id="f-website" name="website_hp" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        {status === 'error' && (
          <p className="err" role="alert">
            {error}{' '}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Message us on WhatsApp instead
            </a>
            .
          </p>
        )}
        <div className="full">
          <button type="submit" disabled={sending}>
            {sending ? 'Sending...' : t.button}
          </button>
        </div>
        <p className="full nt">We use your details only to answer this inquiry.</p>
      </form>
    </div>
  );
}
