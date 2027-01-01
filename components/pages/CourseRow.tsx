import Link from 'next/link';
import { PanelDrawing } from './Drawing';
import { courseDrawing } from './drawings';
import type { CourseSummary } from './course-data';

/** One course as a row: drawing, title and one-liner, length bars, fee and level. Values come from the data. */
export default function CourseRow({ course, headingLevel = 3 }: { course: CourseSummary; headingLevel?: 2 | 3 }) {
  const d = courseDrawing(course.slug);
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const filled = course.months ? Math.min(3, course.months) : 0;
  const mobile = [course.length, course.level.toLowerCase()].filter(Boolean).join(', ');
  return (
    <Link className="co" href={`/courses/${course.slug}`}>
      <PanelDrawing svg={d.svg} tone={d.tone} />
      <span>
        <H>{course.title}</H>
        <span className="t">{course.oneLiner}</span>
        <span className="mob">
          {course.feeShort && <b>{course.feeShort}</b>}
          {course.feeShort && mobile && <br />}
          {mobile}
        </span>
      </span>
      <span className="len">
        {course.months ? (
          <span className="mo" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < filled ? 'y' : 'n'} />
            ))}
          </span>
        ) : null}
        {course.length && <b>{course.length}</b>}
      </span>
      <span className="fee">
        {course.feeShort && <b>{course.feeShort}</b>}
        <span>{course.level}</span>
      </span>
      <span className="ar" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
