import { extractJsonFromResponse, runChatCompletion } from './client';
import type { AiAuditContext } from './usage-log';
import { stripHtml } from '@/lib/utils';
import type { FactCheckItem } from '@/types';

export const CHECK_FACTS_PROMPT = `Сравни оригинал и упрощённый текст. Извлеки из оригинала все факты:
числа, даты, суммы, имена, организации, препараты, законы, формулы,
ссылки на пункты договоров. Проверь каждый в упрощённом тексте.
Формат — только JSON-массив:
[{"fact":"...","type":"number|date|name|organization|drug|law|formula|contract_reference|other","status":"kept|lost|changed","note":"почему lost/changed или пусто"}]`;

export async function checkFacts(
  originalText: string,
  simplifiedHtml: string,
  signal?: AbortSignal,
  audit?: Omit<AiAuditContext, 'action'>
): Promise<FactCheckItem[]> {
  const simplifiedPlain = stripHtml(simplifiedHtml);
  const userMessage = `ОРИГИНАЛ:\n${originalText.slice(0, 10000)}\n\nУПРОЩЁННЫЙ ТЕКСТ:\n${simplifiedPlain.slice(0, 10000)}`;

  const raw = await runChatCompletion({
    systemPrompt: CHECK_FACTS_PROMPT,
    userMessage,
    temperature: 0,
    signal,
    audit: audit ? { ...audit, action: 'check-facts' } : undefined,
  });

  try {
    const parsed = extractJsonFromResponse<FactCheckItem[]>(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.fact === 'string')
      .map((item) => ({
        fact: item.fact.trim(),
        type: item.type || 'other',
        status: item.status === 'lost' || item.status === 'changed' ? item.status : 'kept',
        note: typeof item.note === 'string' ? item.note.trim() : '',
      }));
  } catch {
    return [];
  }
}
