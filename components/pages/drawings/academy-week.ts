/**
 * /courses hero: a week with the class days filled in. Drawn for the approved design (dcs-pages-kit).
 * The class days come from the course data; the design's "2 hrs" labels are left out because the
 * length of a class is not in the data.
 */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

/** @param classDays short day names, e.g. ['Tue', 'Thu', 'Sat'] */
export default function academyWeekSvg(classDays: string[]) {
  const on = new Set(classDays);
  const names = DAYS.filter((d) => on.has(d)).map((d) => FULL[d]);
  const label = names.length
    ? `A week with classes on ${names.join(', ').replace(/, ([^,]+)$/, ' and $1')}`
    : 'A week of classes';
  let delay = 0;
  const cols = DAYS.map((d, i) => {
    const x = 14 + i * 83;
    const cx = x + 36;
    const isOn = on.has(d);
    let col = `<rect x="${x}" y="54" width="72" height="330" rx="12" fill="#171B49" stroke="#3A3F80"></rect><text x="${cx}" y="38" text-anchor="middle" fill="${isOn ? '#FFC773' : '#A9ADD3'}" font-size="19" font-weight="700">${d}</text>`;
    if (isOn) {
      col += `<g class="grow" style="animation-delay: ${delay.toFixed(2)}s"><rect x="${x}" y="154" width="72" height="230" rx="12" fill="url(#wk)"></rect><text x="${cx}" y="188" text-anchor="middle" fill="#11143A" font-size="19" font-weight="700">Class</text></g>`;
      delay += 0.25;
    }
    return col;
  }).join('');
  return `<svg role="img" aria-label="${label}" viewBox="0 0 600 430"><defs><linearGradient id="wk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD48F"></stop><stop offset="1" stop-color="#F08A24"></stop></linearGradient><radialGradient id="wg"><stop offset="0" stop-color="#F9A63A" stop-opacity=".4"></stop><stop offset="1" stop-color="#F9A63A" stop-opacity="0"></stop></radialGradient></defs><ellipse cx="310" cy="250" rx="300" ry="180" fill="url(#wg)"></ellipse>${cols}</svg>`;
}
