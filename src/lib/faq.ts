import { getCollection, type CollectionEntry } from 'astro:content';
import { normalizePath } from './navigation';
import type { SiteLang } from './globals';

export interface ParsedFaqQuestion {
  question: string;
  answer: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  description?: string;
  order: number;
  featured: boolean;
  category: 'learning' | 'translation';
  lang: SiteLang;
  questions: ParsedFaqQuestion[];
}

export function parseFaqMarkdownBody(body: string): ParsedFaqQuestion[] {
  const sections = body.split(/^##\s+/m).slice(1);
  return sections
    .map((section) => {
      const newlineIdx = section.indexOf('\n');
      if (newlineIdx === -1) return null;
      const question = section.slice(0, newlineIdx).trim();
      const answer = section.slice(newlineIdx + 1).trim();
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter((item): item is ParsedFaqQuestion => item !== null);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineMarkdown(raw: string): string {
  let html = escapeHtml(raw);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[\s(])(?:\*|_)([^*_]+)(?:\*|_)/g, '$1<em>$2</em>');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return html;
}

export function renderFaqAnswerHtml(markdown: string): string {
  const blocks = markdown.trim().split(/\r?\n\s*\r?\n/);

  return blocks
    .map((block) => {
      const lines = block
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length === 0) return '';

      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        const items = lines
          .map((l) => `<li>${formatInlineMarkdown(l.replace(/^[-*]\s+/, ''))}</li>`)
          .join('');
        return `<ul>${items}</ul>`;
      }

      if (lines.every((l) => /^\d+\.\s+/.test(l))) {
        const items = lines
          .map((l) => `<li>${formatInlineMarkdown(l.replace(/^\d+\.\s+/, ''))}</li>`)
          .join('');
        return `<ol>${items}</ol>`;
      }

      return `<p>${lines.map(formatInlineMarkdown).join('<br />')}</p>`;
    })
    .filter(Boolean)
    .join('\n');
}

function toFaqGroup(entry: CollectionEntry<'faq'>): FaqGroup {
  return {
    id: entry.id,
    title: entry.data.title,
    ...(entry.data.description !== undefined && { description: entry.data.description }),
    order: entry.data.order,
    featured: entry.data.featured,
    category: entry.data.category,
    lang: entry.data.lang,
    questions: parseFaqMarkdownBody(entry.body ?? ''),
  };
}

export async function getFaqByCategory(
  category: 'learning' | 'translation',
  lang: SiteLang = 'ru'
): Promise<FaqGroup[]> {
  const entries = await getCollection(
    'faq',
    (entry) => entry.data.category === category && entry.data.lang === lang
  );
  return entries.sort((a, b) => a.data.order - b.data.order).map(toFaqGroup);
}

export async function getFaqForPlacement(
  pathname: string,
  lang: SiteLang = 'ru'
): Promise<ParsedFaqQuestion[]> {
  const current = normalizePath(pathname);
  const entries = await getCollection(
    'faq',
    (entry) =>
      entry.data.lang === lang &&
      entry.data.placement.some((place) => normalizePath(place) === current)
  );

  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .flatMap((entry) => parseFaqMarkdownBody(entry.body ?? ''));
}
