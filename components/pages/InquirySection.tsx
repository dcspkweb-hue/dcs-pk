import InquiryForm from './InquiryForm';

interface InquirySectionProps {
  variant: 'quote' | 'admission';
  options: string[];
  selected?: string;
  attendOptions?: string[];
  whatsappHref: string;
  /** Phone shown in "Prefer to talk?", from the site settings */
  phone: string;
  /** Admission: short class days ("Tue, Thu and Sat"), when the data has them */
  classDays?: string;
  /** Admission: campus name, e.g. "Gulberg II" */
  campus?: string;
  /** Admission: whether live online classes are offered */
  online?: boolean;
}

/** Dark band at the end of the page: reasons on the left, the form on the right. Buttons link to #inquiry. */
export default function InquirySection({
  variant,
  options,
  selected,
  attendOptions,
  whatsappHref,
  phone,
  classDays,
  campus = 'Gulberg II',
  online,
}: InquirySectionProps) {
  const admission = variant === 'admission';
  const talk = (
    <li>
      <b>Prefer to talk?</b>
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
        Call or WhatsApp {phone}
      </a>
    </li>
  );

  return (
    <section className="fm" id="inquiry" aria-labelledby="inquiry-title">
      <div className="w">
        <div>
          <h2 id="inquiry-title">{admission ? 'Reserve your seat in the next batch' : 'Have a project in mind?'}</h2>
          <p className="lead">
            {admission
              ? 'Send your details and our admissions desk will share the schedule, fee and payment options.'
              : 'Tell us what you need. We reply with a clear scope, timeline and price.'}
          </p>
          <ul className="pt">
            {admission ? (
              <>
                <li>
                  <b>{online ? 'Onsite or live online' : 'Onsite classes'}</b>
                  {campus} campus in Lahore{online ? ', or from anywhere' : ''}
                </li>
                {classDays && (
                  <li>
                    <b>Classes on {classDays}</b>
                    {online ? 'The same live class onsite and online' : `At our ${campus} campus`}
                  </li>
                )}
              </>
            ) : (
              <>
                <li>
                  <b>Reply in 2–4 business hours</b>From our team in Gulberg II, Lahore
                </li>
                <li>
                  <b>Private from the start</b>We sign an NDA if you need one
                </li>
              </>
            )}
            {admission && (
              <li>
                <b>Reply in 2–4 business hours</b>From our admissions desk in {campus}, Lahore
              </li>
            )}
            {talk}
          </ul>
        </div>
        <InquiryForm
          variant={variant}
          options={options}
          selected={selected}
          attendOptions={attendOptions}
          whatsappHref={whatsappHref}
        />
      </div>
    </section>
  );
}
