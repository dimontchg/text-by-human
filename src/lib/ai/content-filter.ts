import { extractJsonFromResponse, runChatCompletion } from './client';
import type { AiAuditContext } from './usage-log';
import type { ContentFilterResult } from '@/types';

export const CONTENT_FILTER_PROMPT = `Проверь текст на запрещённый контент: наркотики, фейки/дезинформация,
насилие, экстремизм, разжигание ненависти, порнография.
Формат — только JSON: {"blocked":false,"reason":null}`;

export async function checkContentFilter(
  text: string,
  signal?: AbortSignal,
  audit?: Omit<AiAuditContext, 'action'>
): Promise<ContentFilterResult> {
  const sample = text.slice(0, 8000);
  const raw = await runChatCompletion({
    systemPrompt: CONTENT_FILTER_PROMPT,
    userMessage: sample,
    temperature: 0,
    signal,
    audit: audit ? { ...audit, action: 'content-filter' } : undefined,
  });

  try {
    const parsed = extractJsonFromResponse<ContentFilterResult>(raw);
    return {
      blocked: Boolean(parsed.blocked),
      reason: parsed.reason ?? null,
    };
  } catch {
    return { blocked: false, reason: null };
  }
}
