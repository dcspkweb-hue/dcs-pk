import Link from 'next/link';
import './pages.css';
import { pagesFont } from './fonts';
import Hero from './Hero';
import FactsStrip from './FactsStrip';
import Faq, { type FaqEntry } from './Faq';
import CourseRow from './CourseRow';
import MentorPhoto from './MentorPhoto';
import InquirySection from './InquirySection';
import MobileBar from './MobileBar';
import MotionPause from './MotionPause';
import { PanelDrawing, SceneDrawing } from './Drawing';
import { AI_WORKFLOW_SVG, courseDrawing } from './drawings';
import { roadmapSteps, type CourseSummary } from './course-data';
import { attendOptions, shortDays } from './academy';
import type { CourseExtras } from './course-extras';

interface CourseDetailPageProps {
  course: CourseSummary & {
    overview?: string;
    whatYouWillLearn?: string;
    syllabus?: string;
    targetAudience?: string;
    videoUrl?: string;
    instructor?: { name: string; designation?: string; bio?: string; photo?: string };
  };
  extras?: CourseExtras;
  faqs: FaqEntry[];
  others: CourseSummary[];
  /** Options for the admission form (all courses) */
  options: string[];
  relatedService?: { name: string; href: string };
  whatsappHref: string;
  phone: string;
  campus: string;
}

export default function CourseDetailPage({
  course,
  extras,
  faqs,
  others,
  options,
  relatedService,
  whatsappHref,
  phone,
  campus,
}: CourseDetailPageProps) {
  const drawing = courseDrawing(course.slug);
  const learn = String(course.whatYouWillLearn || '')
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);
  const steps = roadmapSteps(course.syllabus);
  const where =
    course.onsite && course.online
      ? `${campus}, Lahore, or live online`
      : course.online
        ? 'Live online'
        : course.onsite
          ? `${campus}, Lahore`
          : undefined;
  const facts = [
    course.lengthFull && { label: 'Duration', value: course.lengthFull },
    course.fee && { label: 'Fee', value: course.fee },
    course.days.length > 0 && { label: 'Classes', value: shortDays(course.days) },
    where && { label: 'Where', value: where },
    { label: 'Level', value: course.level },
  ].filter(Boolean) as Array<{ label: string; value: string }>;
  const mode = course.onsite && course.online ? 'Onsite or online' : course.online ? 'Online' : course.onsite ? 'Onsite' : undefined;

  return (
    <div className={`sv ${pagesFont.variable}`}>
      <Hero
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Academy', href: '/courses' },
          { label: course.shortName },
        ]}
        title={course.title}
        titleStyle={{ fontSize: 'clamp(39px, 4.5cqi, 64px)' }}
        text={course.overview}
        primary={{ label: 'Submit admission inquiry', href: '#inquiry' }}
        whatsappHref={whatsappHref}
        visual={
          course.slug === 'ai-automation' ? (
            <SceneDrawing svg={AI_WORKFLOW_SVG} />
          ) : (
            <PanelDrawing svg={drawing.svg} tone={drawing.tone} className="big" />
          )
        }
      />

      <FactsStrip facts={facts} className={facts.length === 5 ? 'five' : undefined} />

      <div className="w cd">
        <div>
          {learn.length > 0 && (
            <section>
              <h2>What you’ll learn</h2>
              <ul className="ou">
                {learn.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </section>
          )}

          {steps.length > 0 && (
            <section>
              <h2>Week-by-week roadmap</h2>
              <ol className="wk">
                {steps.map((s, i) => (
                  <li key={i}>
                    <i aria-hidden="true">{s.num}</i>
                    <div>
                      <b>
                        <span className="vh">{s.label}: </span>
                        {s.title}
                      </b>
                      {s.details && <span>{s.details}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {course.videoUrl && (
            <section>
              <h2>Watch the course introduction</h2>
              <div className="vid">
                <iframe
                  src={course.videoUrl}
                  title={`${course.shortName} course introduction`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}

          {extras && extras.tools.length > 0 && (
            <section>
              <h2>Tools you’ll master</h2>
              <div className="to">
                {extras.tools.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </section>
          )}

          {(extras?.audience.length || course.targetAudience) && (
            <section>
              <h2>Is this course right for you?</h2>
              {extras && extras.audience.length > 0 ? (
                <ul className="rs" style={{ gridTemplateColumns: 'minmax(0, 1fr)', marginTop: 22 }}>
                  {extras.audience.map((a) => (
                    <li key={a.title}>
                      <b>{a.title}</b>
                      {a.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="aud">{course.targetAudience}</p>
              )}
            </section>
          )}

          {course.instructor && (
            <section>
              <h2>Learn from a practitioner</h2>
              <div className="me">
                <MentorPhoto name={course.instructor.name} photo={course.instructor.photo} sizes="200px" />
                <div>
                  <b>{course.instructor.name}</b>
                  {course.instructor.designation && <span>{course.instructor.designation}</span>}
                </div>
              </div>
              {course.instructor.bio && <p style={{ marginTop: 20, color: '#474B70' }}>{course.instructor.bio}</p>}
            </section>
          )}
        </div>

        <aside className="en" aria-labelledby="en-title">
          <h3 id="en-title">Inquire about next batch</h3>
          {course.feeShort && <div className="big">{course.feeShort}</div>}
          <dl>
            <div>
              <dt>Starts</dt>
              <dd>Ask for the date</dd>
            </div>
            {mode && (
              <div>
                <dt>Mode</dt>
                <dd>{mode}</dd>
              </div>
            )}
            <div>
              <dt>Campus</dt>
              <dd>{campus}, Lahore</dd>
            </div>
            <div>
              <dt>Certificate</dt>
              <dd>DCS Academy</dd>
            </div>
          </dl>
          <a className="btn gold" href="#inquiry">
            Submit admission inquiry
          </a>
          <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Inquire via WhatsApp
          </a>
        </aside>
      </div>

      <Faq items={faqs} title="Common questions" style={{ paddingTop: 70 }} />

      {(others.length > 0 || relatedService) && (
        <div style={{ background: '#F1F1F8', padding: '76px 0 84px' }}>
          <div className="w">
            <h2 className="h2">Explore other programs</h2>
            {others.length > 0 && (
              <div className="cs">
                {others.map((c) => (
                  <CourseRow key={c.slug} course={c} />
                ))}
              </div>
            )}
            {relatedService && (
              <p className="svc-link">
                Need this built for your business instead? <Link href={relatedService.href}>See our {relatedService.name} service</Link>
              </p>
            )}
          </div>
        </div>
      )}

      <InquirySection
        variant="admission"
        options={options}
        selected={course.shortName}
        attendOptions={attendOptions(course.online, campus)}
        whatsappHref={whatsappHref}
        phone={phone}
        classDays={course.days.length ? shortDays(course.days) : undefined}
        campus={campus}
        online={course.online}
      />
      <MobileBar label="Enroll" whatsappHref={whatsappHref} />
      <MotionPause />
    </div>
  );
}
