import { courseShortName, readCourseFacts } from '@/lib/seo-content';

/** Course levels, from the existing map in CoursesPageClient */
const COURSE_LEVELS: Record<string, string> = {
  'ai-automation': 'Intermediate',
  'web-development': 'Beginner → Pro',
  'graphic-designing-with-ai': 'Beginner → Pro',
  'video-editing-graphic-design': 'Beginner',
  'computer-basics': 'Absolute Beginner',
};

/** "Beginner → Pro" reads "Beginner to pro" in the design */
export function courseLevel(slug: string) {
  const l = COURSE_LEVELS[slug] || 'All Levels';
  const s = l.replace(/\s*→\s*/g, ' to ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export interface CourseInput {
  slug: string;
  title: string;
  overview?: string;
  duration?: string;
}

export interface CourseSummary {
  slug: string;
  title: string;
  shortName: string;
  oneLiner: string;
  /** "2 months" */
  length?: string;
  /** "2 months (8 weeks)" */
  lengthFull?: string;
  months?: number;
  /** "PKR 45,000 to 50,000" */
  fee?: string;
  /** "PKR 45–50k" */
  feeShort?: string;
  feeFrom?: number;
  feeTo?: number;
  level: string;
  /** Short class days, e.g. ['Tue', 'Thu', 'Sat'] */
  days: string[];
  /** "Tuesday, Thursday and Saturday" */
  schedule?: string;
  online: boolean;
  onsite: boolean;
}

const lowerUnits = (s: string) => s.replace(/\b(Months?|Weeks?|Days?|Hours?)\b/g, (m) => m.toLowerCase());

/** The part of the overview after the first colon and before "Fee"; otherwise the whole overview */
export function courseOneLiner(overview = '') {
  const m = overview.match(/^[^:]*:\s*([\s\S]*?)\s*\bFee\b/);
  let s = (m ? m[1] : overview).trim();
  if (!s) return overview.trim();
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

export function summarizeCourse(c: CourseInput): CourseSummary {
  const overview = String(c.overview || '');
  const facts = readCourseFacts(overview);
  const duration = String(c.duration || '').trim();
  const months = duration.match(/(\d+)\s*Months?/i);
  let feeTo: number | undefined;
  let feeShort = facts.feeText;
  if (facts.feeText) {
    const nums = facts.feeText.match(/[\d,]+/g)?.map((n) => Number(n.replace(/,/g, ''))) || [];
    feeTo = nums[1];
    if (nums.length === 2 && nums.every((n) => n % 1000 === 0)) feeShort = `PKR ${nums[0] / 1000}–${nums[1] / 1000}k`;
  }
  const dayMatch = overview.match(/((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:\/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun))+)/);
  return {
    slug: c.slug,
    title: c.title,
    shortName: courseShortName(c.title),
    oneLiner: courseOneLiner(overview),
    length: duration ? lowerUnits(duration.split('(')[0].trim()) : undefined,
    lengthFull: duration ? lowerUnits(duration) : undefined,
    months: months ? Number(months[1]) : undefined,
    fee: facts.feeText,
    feeShort,
    feeFrom: facts.feeFromPkr,
    feeTo,
    level: courseLevel(c.slug),
    days: dayMatch ? dayMatch[1].split('/') : [],
    schedule: facts.schedule,
    online: facts.online,
    onsite: /onsite|on-site|in person/i.test(overview),
  };
}

const NUM = (n: number) => n.toLocaleString('en-US');

/** Facts for the /courses strip, only where the courses' data gives them */
export function academyFacts(courses: CourseSummary[], campus: string) {
  const facts: Array<{ label: string; value: string }> = [];
  const schedules = Array.from(new Set(courses.map((c) => c.schedule).filter(Boolean)));
  if (schedules.length === 1) facts.push({ label: 'Classes', value: schedules[0]! });
  const anyOnline = courses.some((c) => c.online);
  const anyOnsite = courses.some((c) => c.onsite);
  if (anyOnsite || anyOnline) {
    facts.push({
      label: 'Where',
      value: anyOnsite && anyOnline ? `${campus} campus in Lahore, or live online` : anyOnline ? 'Live online' : `${campus} campus in Lahore`,
    });
  }
  const months = courses.map((c) => c.months).filter((m): m is number => typeof m === 'number');
  if (months.length) {
    const lo = Math.min(...months);
    const hi = Math.max(...months);
    facts.push({ label: 'Length', value: lo === hi ? `${lo} month${lo > 1 ? 's' : ''}` : `${lo} to ${hi} months` });
  }
  const fees = courses.flatMap((c) => [c.feeFrom, c.feeTo]).filter((f): f is number => typeof f === 'number');
  if (fees.length) {
    const lo = Math.min(...fees);
    const hi = Math.max(...fees);
    facts.push({ label: 'Fees', value: lo === hi ? `PKR ${NUM(lo)}` : `PKR ${NUM(lo)} to ${NUM(hi)}` });
  }
  return facts;
}

/** "Gulberg II" when the site address has it, otherwise "Lahore" */
export function campusName(address = '') {
  const m = address.match(/Gulberg\s+[IVX]+/i);
  return m ? m[0].replace(/gulberg/i, 'Gulberg') : 'Lahore';
}

export interface TeamMember {
  name: string;
  slug?: string;
  photo?: string;
  designation?: string;
}

const norm = (s: string) => s.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

/** The team member whose name matches an instructor name ("Maria Malik (SEO Module)" matches "Maria Malik") */
export function findTeamMember(instructor: string, team: TeamMember[]) {
  const n = norm(instructor);
  if (!n) return undefined;
  return team.find((t) => norm(String(t.name || '')) === n);
}

/** An instructor line that names a group rather than one person */
export const isGroupName = (name: string) => /,|&|\band\b|\bteam\b/i.test(name);

export function initials(name: string) {
  if (isGroupName(name)) return 'DCS';
  return name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

/** Only a real video: an empty value or the seed placeholder (dQw4w9WgXcQ) counts as no video */
export function realVideoUrl(url?: string) {
  const u = String(url || '').trim();
  if (!u || /dQw4w9WgXcQ/.test(u)) return undefined;
  return /^https:\/\//.test(u) ? u : undefined;
}

/**
 * Roadmap steps from the syllabus. Lines look like "Week 1: Title – details" or "Module 1: Title".
 * The number is shown once; repeated "Module 1: Week 1:" prefixes and the old generic filler lines are dropped.
 */
const FILLER = /^(comprehensive practical coverage|hands-on lab exercises|live project implementation|practical module( \d+)? exercise)\.?$/i;
export function roadmapSteps(syllabus = '') {
  return String(syllabus)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !FILLER.test(l))
    .map((line, i) => {
      let num = String(i + 1);
      let word = 'Step';
      let rest = line;
      const pre = /^(?:(?:week|module|lesson|day|part)\s*([\d–-]+)\s*[:.–-]\s*)+/i;
      const m = rest.match(pre);
      if (m) {
        const parts = Array.from(m[0].matchAll(/(week|module|lesson|day|part)\s*([\d–-]+)/gi));
        const last = parts[parts.length - 1];
        if (last) {
          word = last[1].charAt(0).toUpperCase() + last[1].slice(1).toLowerCase();
          num = last[2];
        }
        rest = rest.slice(m[0].length);
      }
      const split = rest.split(/\s+[–—]\s+|\s+-\s+/);
      const title = split.shift()!.trim();
      const details = split.join(' – ').trim();
      return { num, label: `${word} ${num}`, title, details: details ? details.charAt(0).toUpperCase() + details.slice(1) : '' };
    })
    .filter((s) => s.title);
}

export { courseShortName };
