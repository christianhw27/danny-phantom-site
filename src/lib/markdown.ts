import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { ContentBlock, ScrollerImage } from '@/types/models';

marked.setOptions({
  breaks: true,
  gfm: true,
});

export function renderMarkdown(source: string): string {
  if (!source) return '';
  const rawHtml = marked.parse(source, { async: false }) as string;
  return DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['target', 'rel'],
  });
}

/**
 * Parses markdown containing optional ```scroller JSON blocks into alternating
 * sanitized HTML chunks and interactive PhotoScroller blocks.
 */
export function parsePostContent(markdown: string): ContentBlock[] {
  if (!markdown) return [];

  const blocks: ContentBlock[] = [];
  const regex = /```scroller\s*\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    const before = markdown.slice(lastIndex, match.index).trim();
    if (before) {
      blocks.push({ type: 'html', html: renderMarkdown(before) });
    }

    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) {
        const images: ScrollerImage[] = parsed
          .filter((item) => item && typeof item.src === 'string' && item.src.trim())
          .map((item) => ({
            src: String(item.src).trim(),
            alt: typeof item.alt === 'string' ? item.alt : '',
            caption: typeof item.caption === 'string' ? item.caption : '',
          }));
        if (images.length > 0) {
          blocks.push({ type: 'scroller', images });
        }
      }
    } catch {
      // Fallback: render invalid scroller JSON as regular code block
      blocks.push({ type: 'html', html: renderMarkdown(match[0]) });
    }

    lastIndex = match.index + match[0].length;
  }

  const after = markdown.slice(lastIndex).trim();
  if (after) {
    blocks.push({ type: 'html', html: renderMarkdown(after) });
  }

  return blocks;
}

export function formatDateId(dateStr: string, style: 'short' | 'long' = 'short'): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  if (style === 'long') {
    return parsed.toLocaleDateString('id-ID', { dateStyle: 'long' });
  }
  return parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}
