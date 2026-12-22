/**
 * Long-form service page content stored as Markdown in content/services/<service-slug>.md
 *
 * File format:
 *   ---
 *   slug: <service slug>
 *   metaTitle: ...            (used as the page <title> as written)
 *   metaDescription: ...
 *   h1: ...                   (the page heading)
 *   ---
 *   Markdown body (see lib/markdown.ts). The "## Frequently asked questions" section becomes
 *   the FAQ block and FAQPage schema.
 *
 * When a file exists it replaces the database description, title and summary on the service page.
 * Server-only: reads the filesystem at build/revalidate time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { FaqItem } from './seo';
import { parseFrontmatter, renderMarkdown } from './markdown';

const SERVICES_DIR = path.join(process.cwd(), 'content', 'services');

export interface ServiceContent {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** Rendered HTML of the body, without the FAQ section */
  html: string;
  toc: Array<{ id: string; text: string }>;
  faqs: FaqItem[];
}

export const getServiceContent = cache((slug: string): ServiceContent | null => {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(SERVICES_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;

  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string).trim() : '');
  const rendered = renderMarkdown(body);

  return {
    slug: str('slug') || slug,
    metaTitle: str('metaTitle'),
    metaDescription: str('metaDescription'),
    h1: str('h1'),
    html: rendered.html,
    toc: rendered.toc,
    faqs: rendered.faqs,
  };
});
