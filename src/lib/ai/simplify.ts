import { runChatCompletion } from './client';
import type { AiAuditContext } from './usage-log';
import type { SimplificationLevel } from '@/types';

const CHUNK_CHAR_LIMIT = 4500;

export function buildSimplifyPrompt(level: SimplificationLevel): string {
  return `Ты — эксперт по упрощению сложных текстов на русском языке. Перепиши текст
так, чтобы он стал понятен студенту 16–25 лет, НЕ меняя и НЕ теряя:

СТРОГО СОХРАНИТЬ:
- все числа, даты, суммы, проценты — точно в исходном виде
- имена людей — полностью
- названия организаций, препаратов, законов, нормативных актов
- формулы и уравнения
- ссылки на пункты/статьи договоров

РАЗРЕШЕНО:
- заменять сложные слова простыми синонимами
- разбивать длинные предложения (≤20–25 слов)
- добавлять пояснения в скобках
- перегруппировывать информацию, добавлять заголовки <h2>/<h3>

УРОВЕНЬ: ${level}
- beginner — максимально простой язык, предложения ≤15 слов, термины объяснять в тексте
- student — умеренное упрощение, термины оставить (они пойдут в глоссарий)
- concise — сжатый пересказ нумерованными тезисами без потери фактов

Если значение термина вызывает сомнение — оставь термин как есть и оберни
в <span data-review="true">.

Выводи ТОЛЬКО HTML (<p>, <h2>, <h3>, <ol><li>) без пояснений.`;
}

export function splitTextIntoChunks(text: string, maxChars: number = CHUNK_CHAR_LIMIT): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return [trimmed];

  const paragraphs = trimmed.split(/\n\s*\n/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (current.length + para.length + 2 <= maxChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      if (current) chunks.push(current);
      if (para.length <= maxChars) {
        current = para;
      } else {
        // Разбиваем слишком длинный абзац по предложениям
        const sentences = para.match(/[^.!?]+[.!?]+(\s|$)/g) || [para];
        let sentenceChunk = '';
        for (const sentence of sentences) {
          if (sentenceChunk.length + sentence.length <= maxChars) {
            sentenceChunk += sentence;
          } else {
            if (sentenceChunk) chunks.push(sentenceChunk.trim());
            sentenceChunk = sentence;
          }
        }
        current = sentenceChunk.trim();
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function sanitizeAiHtml(raw: string): string {
  return raw
    .replace(/^```html\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

export async function simplifyText(
  text: string,
  level: SimplificationLevel,
  signal?: AbortSignal,
  audit?: Omit<AiAuditContext, 'action'>
): Promise<string> {
  const systemPrompt = buildSimplifyPrompt(level);
  const chunks = splitTextIntoChunks(text);

  const results: string[] = [];
  for (const chunk of chunks) {
    const html = await runChatCompletion({
      systemPrompt,
      userMessage: chunk,
      temperature: 0.2,
      signal,
      audit: audit ? { ...audit, action: 'simplify' } : undefined,
    });
    results.push(sanitizeAiHtml(html));
  }

  return results.join('\n');
}
