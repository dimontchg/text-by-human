import { runChatCompletion } from './client';
import { sanitizeAiHtml } from './sanitize';
import { splitTextIntoChunks } from '@/lib/chunking';
import type { AiAuditContext } from './usage-log';
import type { SimplificationLevel } from '@/types';

export { splitTextIntoChunks };

export function buildSimplifyPrompt(level: SimplificationLevel): string {
  return `Ты — эксперт по упрощению сложных текстов на русском языке. Перепиши текст
так, чтобы он стал понятен студенту 16–25 лет, НЕ меняя и НЕ теряя:

СТРОГО СОХРАНИТЬ:
- все числа, даты, суммы, проценты — точно в исходном виде
- имена людей — полностью
- названия организаций, препаратов, законов, нормативных актов
- формулы и уравнения (включая LaTeX-формулы $...$, $$...$$, \\(...\\) — не менять)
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
- notes — структурированный учебный конспект с подзаголовками <h2>/<h3> и списком ключевых определений, дат и выводов для подготовки к экзамену
- colloquial — неформальный разговорный стиль, как если бы материал объяснял преподаватель на семинаре живым языком, без потери фактов
- scientific — научный стиль с полным сохранением терминологии, но с упрощением перегруженного синтаксиса и разбивкой длинных предложений

Если значение термина вызывает сомнение — оставь термин как есть и оберни
в <span data-review="true">.

Выводи ТОЛЬКО HTML (<p>, <h2>, <h3>, <ol><li>) без пояснений.`;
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
