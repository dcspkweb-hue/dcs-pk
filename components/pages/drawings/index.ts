import web from './web';
import ai from './ai';
import ecommerce from './ecommerce';
import software from './software';
import cloud from './cloud';
import hosting from './hosting';
import marketing from './marketing';
import social from './social';
import video from './video';
import graphic from './graphic';
import courseAi from './course-ai';
import courseCyber from './course-cyber';
import courseWeb from './course-web';
import courseVideo from './course-video';
import courseDesign from './course-design';
import courseMarketing from './course-marketing';
import courseComputer from './course-computer';
export { default as SECURITY_MAP_SVG } from './security-map';
export { default as SERVICES_CORE_SVG } from './services-core';

export type DrawingTone = 'navy' | 'sand' | 'ind';

export interface PanelDrawing {
  /** Colour of the panel behind the drawing */
  tone: DrawingTone;
  /** Column span in the 12-column desktop grid on /services */
  span: 5 | 6 | 7;
  svg: string;
}

/** Each service's line drawing, by service slug (cybersecurity uses SECURITY_MAP_SVG) */
export const SERVICE_DRAWINGS: Record<string, PanelDrawing> = {
  'web-design-development': { tone: 'navy', span: 7, svg: web },
  'ai-automation-chatbot-development': { tone: 'sand', span: 5, svg: ai },
  'ecommerce-development': { tone: 'ind', span: 5, svg: ecommerce },
  'software-application-development': { tone: 'navy', span: 7, svg: software },
  'cloud-devops-solutions': { tone: 'sand', span: 6, svg: cloud },
  'domain-hosting-it-support': { tone: 'ind', span: 6, svg: hosting },
  'digital-marketing-seo': { tone: 'navy', span: 7, svg: marketing },
  'social-media-management': { tone: 'sand', span: 5, svg: social },
  'video-editing-motion-graphics': { tone: 'ind', span: 5, svg: video },
  'graphic-design-branding': { tone: 'navy', span: 7, svg: graphic },
};


export { default as academyWeekSvg } from './academy-week';
export { default as AI_WORKFLOW_SVG } from './ai-workflow';

/** Each course's line drawing, by course slug. Unknown slugs use the computer drawing. */
export const COURSE_DRAWINGS: Record<string, { tone: DrawingTone; svg: string }> = {
  'ai-automation': { tone: 'sand', svg: courseAi },
  'cyber-security-course': { tone: 'navy', svg: courseCyber },
  'web-development': { tone: 'ind', svg: courseWeb },
  'video-editing-graphic-design': { tone: 'sand', svg: courseVideo },
  'graphic-designing-with-ai': { tone: 'navy', svg: courseDesign },
  'digital-marketing-seo': { tone: 'ind', svg: courseMarketing },
  'computer-basics': { tone: 'sand', svg: courseComputer },
};

export const courseDrawing = (slug: string) => COURSE_DRAWINGS[slug] || COURSE_DRAWINGS['computer-basics'];
