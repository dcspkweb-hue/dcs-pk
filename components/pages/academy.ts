import type { CourseSummary } from './course-data';

/** The academy's corporate offer, listed in the admission form after the courses */
export const CORPORATE_OPTION = 'Corporate & Group Training';

/** Admission form options: each course's short name from the data, then corporate training */
export function courseOptions(courses: CourseSummary[]) {
  const names: string[] = [];
  courses.forEach((c) => {
    if (!names.includes(c.shortName)) names.push(c.shortName);
  });
  return [...names, CORPORATE_OPTION];
}

/** "How will you attend?" choices from the course facts */
export function attendOptions(online: boolean, campus: string) {
  return online ? [`Onsite in ${campus}`, 'Live online'] : [`Onsite in ${campus}`];
}

/** ['Tue', 'Thu', 'Sat'] → "Tue, Thu and Sat" */
export const shortDays = (days: string[]) => days.join(', ').replace(/, ([^,]+)$/, ' and $1');
