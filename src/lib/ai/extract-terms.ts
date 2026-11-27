import { extractJsonFromResponse, runChatCompletion } from './client';
import type { AiAuditContext } from './usage-log';
import type { GlossaryItem } from '@/types';

export const EXTRACT_TERMS_PROMPT = `Извлеки ВСЕ термины из текста. Формат ответа — только JSON-массив:
[{"term":"...","definition":"определение ≤2 предложений простым языком","needsReview":false}]
needsReview = true, если ты не уверен в определении.`;

export async function extractTerms(
  text: string,
  signal?: AbortSignal,
  audit?: Omit<AiAuditContext, 'action'>
): Promise<GlossaryItem[]> {
  const sample = text.slice(0, 12000);
  const raw = await runChatCompletion({
    systemPrompt: EXTRACT_TERMS_PROMPT,
    userMessage: sample,
    temperature: 0.1,
    signal,
    audit: audit ? { ...audit, action: 'extract-terms' } : undefined,
  });

  try {
    const parsed = extractJsonFromResponse<GlossaryItem[]>(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.term === 'string' && typeof item.definition === 'string')
      .map((item) => ({
        term: item.term.trim(),
        definition: item.definition.trim(),
        needsReview: Boolean(item.needsReview),
      }));
  } catch {
    return [];
  }
}
