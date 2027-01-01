import Link from 'next/link';
import './pages.css';
import { pagesFont } from './fonts';
import Hero from './Hero';
import FactsStrip from './FactsStrip';
import ProcessLine from './ProcessLine';
import Faq from './Faq';
import CourseRow from './CourseRow';
import MentorPhoto from './MentorPhoto';
import InquirySection from './InquirySection';
import MotionPause from './MotionPause';
import { SceneDrawing } from './Drawing';
import { academyWeekSvg } from './drawings';
import {
  academyFacts,
  findTeamMember,
  isGroupName,
  summarizeCourse,
  type CourseInput,
  type TeamMember,
} from './course-data';
import { attendOptions, courseOptions, shortDays } from './academy';

interface CoursesPageProps {
  courses: Array<CourseInput & { instructor_name?: string }>;
  team: TeamMember[];
  whatsappHref: string;
  phone: string;
  campus: string;
}

const JOURNEY = [
  { title: 'Enroll', text: 'Book your seat online or on WhatsApp and choose an online or offline batch.' },
  { title: 'Learn', text: 'Live classes with practical lab sessions and weekly assignments.' },
  { title: 'Build', text: 'Create a capstone portfolio project with mentor reviews.' },
  { title: 'Get Certified', text: 'Earn a verified certificate and career guidance to land work.' },
];

const FAQS = [
  {
    question: 'Are classes online or offline?',
    answer: 'Both. You can join in person at our Lahore campus or attend the same live class online.',
  },
  {
    question: 'Do I need prior experience?',
    answer:
      'No. Computer Basics and Video & Design start from zero; Web Engineering and AI Automation start with fundamentals.',
  },
  {
    question: 'Will I get a certificate?',
    answer:
      'Yes. Every student who completes the course and capstone project receives a verified DCS Academy certificate.',
  },
  {
    question: 'How do I enroll in the next batch?',
    answer:
      'Click Enroll on any course or message us on WhatsApp and our admissions desk will share the schedule and fees.',
  },
];

export default function CoursesPage({ courses, team, whatsappHref, phone, campus }: CoursesPageProps) {
  const summaries = courses.map(summarizeCourse);
  const days = Array.from(new Set(summaries.flatMap((s) => s.days)));
  const commonDays = summaries.every((s) => s.days.join() === summaries[0]?.days.join()) ? summaries[0]?.days || [] : [];
  const online = summaries.some((s) => s.online);

  // Mentors: each course's instructor once; a line that names a group is left out (its people appear on their own)
  const mentors: Array<{ name: string; photo?: string; subjects: string[] }> = [];
  courses.forEach((c, i) => {
    const raw = String(c.instructor_name || '').trim();
    if (!raw || isGroupName(raw)) return;
    const member = findTeamMember(raw, team);
    const name = (member?.name || raw.replace(/\(.*?\)/g, '')).trim();
    const existing = mentors.find((m) => m.name.toLowerCase() === name.toLowerCase());
    const subject = summaries[i].shortName;
    if (existing) {
      if (!existing.subjects.includes(subject)) existing.subjects.push(subject);
    } else {
      mentors.push({ name, photo: member?.photo || undefined, subjects: [subject] });
    }
  });

  return (
    <div className={`sv ${pagesFont.variable}`}>
      <Hero
        kicker="DCS Training Academy, Lahore"
        title="Learn skills that get you hired"
        text="Practical, industry-led courses in AI automation, web engineering, design and computer fundamentals, taught by working professionals from Dream Cyber Security."
        primary={{ label: 'Explore courses', href: '#courses' }}
        secondaryLabel="Ask on WhatsApp"
        whatsappHref={whatsappHref}
        visual={<SceneDrawing svg={academyWeekSvg(commonDays.length ? commonDays : days)} />}
      />

      <FactsStrip facts={academyFacts(summaries, campus)} />

      <div className="w" id="courses" style={{ paddingTop: 76, scrollMarginTop: 90 }}>
        <h2 className="h2">Career-focused courses, real projects</h2>
        <p className="sub">
          Every course is hands-on, mentor-led and ends with a portfolio project and a verified certificate.
        </p>
        <div className="cs">
          {summaries.map((c) => (
            <CourseRow key={c.slug} course={c} />
          ))}
        </div>
        <div className="corp">
          <div>
            <h3>Corporate &amp; Group Training</h3>
            <p>
              Upskill your team with a custom curriculum in AI automation, cybersecurity awareness or web development,
              on-site or online.
            </p>
          </div>
          <Link className="btn gold" href="/contact?inquiry_type=corporate_training">
            Request training plan
          </Link>
        </div>
      </div>

      <ProcessLine className="jr" title="From first class to certified professional" steps={JOURNEY} />

      <section className="w" style={{ padding: '88px 0 0' }}>
        <h2 className="h2">Learn from people who do the work.</h2>
        {mentors.length > 0 && (
          <div className="men">
            {mentors.map((m) => (
              <div key={m.name}>
                <MentorPhoto name={m.name} photo={m.photo} sizes="(max-width: 800px) 45vw, 300px" />
                <b>{m.name}</b>
                <span>{m.subjects.join(' & ')}</span>
              </div>
            ))}
          </div>
        )}
        <ul className="rs">
          <li>
            <b>Taught by industry experts</b>Trainers who build real projects for clients at Dream Cyber Security every
            day.
          </li>
          <li>
            <b>100% practical labs</b>Learn by doing: every class has hands-on lab work, not just slides.
          </li>
          <li>
            <b>Portfolio-ready projects</b>Graduate with real capstone projects you can show to employers and clients.
          </li>
          <li>
            <b>Online &amp; offline batches</b>Join in person at our Lahore campus or live online from anywhere.
          </li>
        </ul>
      </section>

      <Faq items={FAQS} title="Questions before you enroll?" style={{ paddingTop: 80 }} />

      <InquirySection
        variant="admission"
        options={courseOptions(summaries)}
        attendOptions={attendOptions(online, campus)}
        whatsappHref={whatsappHref}
        phone={phone}
        classDays={commonDays.length ? shortDays(commonDays) : undefined}
        campus={campus}
        online={online}
      />
      <MotionPause />
    </div>
  );
}
