import { prisma } from '@/lib/prisma';
import { getVkConfig, sendVkMessage } from '@/lib/vk/api';

export type AiActionType =
  | 'content-filter'
  | 'simplify'
  | 'extract-terms'
  | 'check-facts'
  | 'explain';

export interface AiAuditContext {
  userId?: string;
  userEmail: string;
  userName?: string | null;
  action: AiActionType;
}

const ACTION_LABELS: Record<AiActionType, string> = {
  'content-filter': 'Фильтр контента',
  simplify: 'Упрощение текста',
  'extract-terms': 'Извлечение терминов',
  'check-facts': 'Проверка фактов',
  explain: 'Объяснение по выделению',
};

export function formatActionLabel(action: string): string {
  return ACTION_LABELS[action as AiActionType] || action;
}

export function formatDateTimeRu(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: process.env.APP_TIMEZONE || 'Europe/Moscow',
  }).format(date);
}

export async function recordAiUsage(params: {
  audit?: AiAuditContext;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}): Promise<void> {
  if (!params.audit) return;

  try {
    const entry = await prisma.aiUsageLog.create({
      data: {
        userId: params.audit.userId ?? null,
        userEmail: params.audit.userEmail,
        userName: params.audit.userName ?? null,
        action: params.audit.action,
        model: params.model,
        promptTokens: params.promptTokens,
        completionTokens: params.completionTokens,
        totalTokens: params.totalTokens,
      },
    });

    const { token, notifyPeerId } = getVkConfig();
    if (token && notifyPeerId) {
      const who = entry.userName ? `${entry.userName} (${entry.userEmail})` : entry.userEmail;
      const msg = [
        'Новый запрос в приложении «Текст по-человечески»',
        `Кто: ${who}`,
        `Время: ${formatDateTimeRu(entry.createdAt)}`,
        `Действие: ${formatActionLabel(entry.action)}`,
        `Токены: ${entry.totalTokens} (вход: ${entry.promptTokens}, выход: ${entry.completionTokens})`,
      ].join('\n');

      await sendVkMessage(notifyPeerId, msg, token).catch(() => undefined);
    }
  } catch {
    // Логирование и уведомления не должны ломать основной ответ API
  }
}
