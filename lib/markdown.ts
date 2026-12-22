/**
 * Small Markdown renderer shared by content/projects and content/services.
 * Supports ## / ### headings, paragraphs, "- " and "1. " lists, **bold**, *italic*, `code` and [links](/path).
 * A "## Frequently asked questions" section with "### Question?" entries is returned as faqs, not HTML.
 */
import type { FaqItem } from './seo';

const FAQ_HEADING = /^frequently asked questions$/i;

export function parseFrontmatter(
  raw: string,
  listKeys: Set<string> = new Set(),
  splitters: Record<string, RegExp> = {}
): { data: Record<string, string | string[]>; body: string } {
  const text = raw.replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  const data: Record<string, string | string[]> = {};
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^([A-Za-z][\w]*):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const value = kv[2].trim();
    data[key] = listKeys.has(key)
      ? value.split(splitters[key] || /\s*\|\s*/).map((v) => v.trim()).filter(Boolean)
      : value;
  }
  return { data, body: match[2] };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Inline markdown: **bold**, *italic*, `code`, [text](url). Internal links stay on-site; external ones get rel attributes. */
function renderInline(text: string): string {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
    const external = /^https?:\/\//i.test(href);
    return external
      ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
      : `<a href="${href}">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

function stripInline(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '');
}

export interface RenderedMarkdown {
  html: string;
  toc: Array<{ id: string; text: string }>;
  faqs: FaqItem[];
  words: number;
}

export function renderMarkdown(body: string): RenderedMarkdown {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  const toc: Array<{ id: string; text: string }> = [];
  const faqs: FaqItem[] = [];
  let words = 0;

  let inFaq = false;
  let currentFaq: FaqItem | null = null;
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const countWords = (t: string) => {
    words += stripInline(t).split(/\s+/).filter(Boolean).length;
  };

  const flushPara = () => {
    if (para.length === 0) return;
    const text = para.join(' ').trim();
    para = [];
    if (!text) return;
    countWords(text);
    if (inFaq) {
      if (currentFaq) currentFaq.answer = currentFaq.answer ? `${currentFaq.answer} ${stripInline(text)}` : stripInline(text);
      return;
    }
    html.push(`<p>${renderInline(text)}</p>`);
  };

  const flushList = () => {
    if (!list) return;
    list.items.forEach(countWords);
    if (inFaq) {
      if (currentFaq) {
        const joined = list.items.map(stripInline).join('; ');
        currentFaq.answer = currentFaq.answer ? `${currentFaq.answer} ${joined}` : joined;
      }
    } else {
      html.push(`<${list.type}>${list.items.map((i) => `<li>${renderInline(i)}</li>`).join('')}</${list.type}>`);
    }
    list = null;
  };

  const flushFaq = () => {
    if (currentFaq && currentFaq.answer) faqs.push(currentFaq);
    currentFaq = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    const h2 = line.match(/^##\s+(.+)$/);
    const h3 = line.match(/^###\s+(.+)$/);
    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    const ol = line.match(/^\s*\d+\.\s+(.+)$/);

    if (h2) {
      flushPara();
      flushList();
      flushFaq();
      const text = h2[1].trim();
      countWords(text);
      if (FAQ_HEADING.test(stripInline(text))) {
        inFaq = true;
        continue;
      }
      inFaq = false;
      const id = slugify(stripInline(text));
      toc.push({ id, text: stripInline(text) });
      html.push(`<h2 id="${id}">${renderInline(text)}</h2>`);
    } else if (h3) {
      flushPara();
      flushList();
      const text = h3[1].trim();
      countWords(text);
      if (inFaq) {
        flushFaq();
        currentFaq = { question: stripInline(text), answer: '' };
      } else {
        html.push(`<h3 id="${slugify(stripInline(text))}">${renderInline(text)}</h3>`);
      }
    } else if (ul || ol) {
      flushPara();
      const type = ul ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push((ul || ol)![1].trim());
    } else if (line.trim() === '') {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  flushFaq();

  return { html: html.join('\n'), toc, faqs, words };
}
