import { runChatCompletion } from './client';
import type { AiAuditContext } from './usage-log';

export const EXPLAIN_SELECTION_PROMPT = `Объясни выделенный фрагмент простым русским языком для студента.
Не более 2–3 предложений. Только объяснение, без вступлений.`;

export async function explainSelection(
  selection: string,
  context?: string,
  signal?: AbortSignal,
  audit?: Omit<AiAuditContext, 'action'>
): Promise<string> {
  const userMessage = context
    ? `Выделенный фрагмент: «${selection}»\n\nКонтекст:\n${context.slice(0, 2000)}`
    : `Выделенный фрагмент: «${selection}»`;

  return runChatCompletion({
    systemPrompt: EXPLAIN_SELECTION_PROMPT,
    userMessage,
    temperature: 0.2,
    signal,
    audit: audit ? { ...audit, action: 'explain' } : undefined,
  });
}
