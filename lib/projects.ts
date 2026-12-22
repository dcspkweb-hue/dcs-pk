/**
 * Project showcases stored as Markdown in content/projects/*.md
 *
 * File format:
 *   ---
 *   title: ...
 *   slug: ...
 *   service: <service slug>          (links the showcase to its service page)
 *   deliverables: item one | item two (lists use " | ")
 *   ---
 *   Markdown body: ## / ### headings, paragraphs, "- " and "1. " lists, **bold**, [links](/path)
 *   A "## Frequently asked questions" section with "### Question?" entries becomes the FAQ block + FAQPage schema.
 *
 * Server-only: reads the filesystem at build/revalidate time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { FaqItem } from './seo';
import { parseFrontmatter as parseFm, renderMarkdown, slugify } from './markdown';

export { slugify };

const PROJECTS_DIR = path.join(process.cwd(), 'content', 'projects');

export interface Project {
  slug: string;
  title: string;
  service: string;
  category: string;
  summary: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  timeline?: string;
  priceFrom?: number;
  priceNote?: string;
  stack: string[];
  industries: string[];
  deliverables: string[];
  cities: string[];
  course?: string;
  posts: string[];
  image?: string;
  updated?: string;
  order: number;
  /** Rendered HTML of the body, without the FAQ section */
  html: string;
  /** Table of contents built from the H2 headings */
  toc: Array<{ id: string; text: string }>;
  faqs: FaqItem[];
  wordCount: number;
}

const LIST_KEYS = new Set(['keywords', 'stack', 'industries', 'deliverables', 'cities', 'posts']);

function toProject(file: string): Project | null {
  const raw = fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8');
  const { data, body } = parseFm(raw, LIST_KEYS, { keywords: /\s*,\s*/ });
  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : '');
  const list = (k: string) => (Array.isArray(data[k]) ? (data[k] as string[]) : []);
  const slug = str('slug') || file.replace(/\.md$/, '');
  if (!str('title')) return null;

  const rendered = renderMarkdown(body);
  const price = parseInt(str('priceFrom').replace(/[^\d]/g, ''), 10);

  return {
    slug,
    title: str('title'),
    service: str('service'),
    category: str('category'),
    summary: str('summary'),
    metaTitle: str('metaTitle') || str('title'),
    metaDescription: str('metaDescription') || str('summary'),
    keywords: list('keywords'),
    timeline: str('timeline') || undefined,
    priceFrom: Number.isFinite(price) && price > 0 ? price : undefined,
    priceNote: str('priceNote') || undefined,
    stack: list('stack'),
    industries: list('industries'),
    deliverables: list('deliverables'),
    cities: list('cities'),
    course: str('course') || undefined,
    posts: list('posts'),
    image: str('image') || undefined,
    updated: str('updated') || undefined,
    order: parseInt(str('order'), 10) || 99,
    html: rendered.html,
    toc: rendered.toc,
    faqs: rendered.faqs,
    wordCount: rendered.words,
  };
}

export const getProjects = cache((): Project[] => {
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map(toProject)
    .filter((p): p is Project => !!p)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
});

export const getProjectBySlug = cache((slug: string): Project | null => {
  return getProjects().find((p) => p.slug === slug) || null;
});

export function getProjectsForService(serviceSlug: string): Project[] {
  return getProjects().filter((p) => p.service === serviceSlug);
}
