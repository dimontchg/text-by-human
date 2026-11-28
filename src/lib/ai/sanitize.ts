/**
 * Безопасная очистка HTML, полученного от ИИ, от потенциально опасных тегов и атрибутов (XSS-защита).
 * Разрешены только структурные теги пересказа: p, h2, h3, ol, ul, li, strong, em, br, span[data-review].
 */
export function sanitizeAiHtml(rawHtml: string): string {
  const withoutCodeFences = rawHtml
    .replace(/^```html\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  // Удаляем script, style, iframe, object, embed, svg, form и их содержимое
  let cleaned = withoutCodeFences
    .replace(/<(script|style|iframe|object|embed|svg|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|form)\b[^>]*\/?>/gi, '');

  // Удаляем обработчики событий on* и javascript: ссылки
  cleaned = cleaned
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

  // Оставляем только разрешённые теги и безопасный атрибут data-review="true" на span
  cleaned = cleaned.replace(/<\/?([a-z0-9-]+)([^>]*)>/gi, (match, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase();
    const isClosing = match.startsWith('</');
    const allowedTags = new Set(['p', 'h2', 'h3', 'ol', 'ul', 'li', 'strong', 'b', 'em', 'i', 'br', 'span']);

    if (!allowedTags.has(tag)) {
      return '';
    }

    if (isClosing) {
      return `</${tag}>`;
    }

    if (tag === 'span' && /data-review\s*=\s*["']true["']/i.test(attrs)) {
      return '<span data-review="true">';
    }

    return `<${tag}>`;
  });

  return cleaned.trim();
}
