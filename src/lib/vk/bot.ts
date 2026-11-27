import { prisma } from '@/lib/prisma';
import { formatActionLabel, formatDateTimeRu } from '@/lib/ai/usage-log';
import {
  getLongPollServer,
  getVkConfig,
  pollLongPollServer,
  sendVkMessage,
  type VkLongPollServer,
  type VkMessageNewUpdate,
} from './api';

export async function buildRecentRequestsReport(limit = 5): Promise<string> {
  const logs = await prisma.aiUsageLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  if (logs.length === 0) {
    return 'Пока в приложении не было ни одного запроса к нейросети.';
  }

  const lines = logs.map((log, index) => {
    const who = log.userName ? `${log.userName} (${log.userEmail})` : log.userEmail;
    return [
      `${index + 1}. ${who}`,
      `   Время: ${formatDateTimeRu(log.createdAt)}`,
      `   Действие: ${formatActionLabel(log.action)}`,
      `   Токены: ${log.totalTokens} (вход: ${log.promptTokens}, выход: ${log.completionTokens})`,
    ].join('\n');
  });

  return ['Последние запросы в приложении «Текст по-человечески»:', '', ...lines].join('\n');
}

export async function buildTodaySummaryReport(): Promise<string> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const logs = await prisma.aiUsageLog.findMany({
    where: { createdAt: { gte: startOfDay } },
    orderBy: { createdAt: 'desc' },
  });

  if (logs.length === 0) {
    return 'Сегодня в приложении ещё не было запросов к нейросети.';
  }

  const totalTokens = logs.reduce((sum, item) => sum + item.totalTokens, 0);
  const promptTokens = logs.reduce((sum, item) => sum + item.promptTokens, 0);
  const completionTokens = logs.reduce((sum, item) => sum + item.completionTokens, 0);

  const uniqueUsers = new Set(logs.map((l) => l.userEmail)).size;

  return [
    `Статистика за сегодня (${new Intl.DateTimeFormat('ru-RU').format(startOfDay)}):`,
    `• Всего запросов к ИИ: ${logs.length}`,
    `• Уникальных пользователей: ${uniqueUsers}`,
    `• Потрачено токенов: ${totalTokens} (вход: ${promptTokens}, выход: ${completionTokens})`,
  ].join('\n');
}

export async function handleVkIncomingText(text: string, peerId?: number): Promise<string> {
  const normalized = text.trim().toLowerCase();

  if (normalized === 'id' || normalized === '/id' || normalized === 'мой id') {
    return peerId
      ? `Ваш peer_id для параметра VK_NOTIFY_PEER_ID: ${peerId}`
      : 'Не удалось определить peer_id этого чата.';
  }

  if (
    normalized === '/today' ||
    normalized === 'сегодня' ||
    normalized === 'итоги'
  ) {
    return buildTodaySummaryReport();
  }

  if (
    normalized === '/last' ||
    normalized === '/stats' ||
    normalized === 'последние' ||
    normalized === 'запросы' ||
    normalized === 'статистика'
  ) {
    return buildRecentRequestsReport(5);
  }

  if (normalized === '/help' || normalized === 'помощь' || normalized === 'начать' || normalized === 'start') {
    return [
      'Бот мониторинга «Текст по-человечески». Доступные команды:',
      '• статистика (или /last) — последние 5 запросов (кто, время, токены)',
      '• сегодня (или /today) — сводка запросов и токенов за сегодня',
      '• id — узнать peer_id этого чата для автоуведомлений',
      '• помощь (или /help) — список команд',
    ].join('\n');
  }

  return [
    'Не понял команду. Доступные команды:',
    '• статистика — последние запросы в приложении',
    '• сегодня — статистика токенов за сегодня',
    '• помощь — справка',
  ].join('\n');
}

export async function startVkLongPollLoop(): Promise<void> {
  const { token, groupId } = getVkConfig();
  if (!token || !groupId) {
    throw new Error(
      'Не заданы VK_BOT_TOKEN или VK_GROUP_ID в .env.local. Добавьте их вручную и перезапустите бота.'
    );
  }

  let serverInfo: VkLongPollServer = await getLongPollServer(groupId, token);
  console.log(`VK Long Poll бот запущен для сообщества ID ${groupId}. Ожидаю сообщения...`);

  while (true) {
    try {
      const response = await pollLongPollServer(serverInfo);

      if (response.failed === 1 && response.ts) {
        serverInfo.ts = response.ts;
        continue;
      }

      if (response.failed === 2 || response.failed === 3) {
        serverInfo = await getLongPollServer(groupId, token);
        continue;
      }

      if (response.ts) {
        serverInfo.ts = response.ts;
      }

      for (const update of response.updates || []) {
        if (update.type === 'message_new') {
          const msgUpdate = update as VkMessageNewUpdate;
          const message = msgUpdate.object?.message;
          if (!message || !message.peer_id) continue;

          const reply = await handleVkIncomingText(message.text || '', message.peer_id);
          await sendVkMessage(message.peer_id, reply, token);
        }
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Ошибка соединения';
      console.error(`Ошибка Long Poll (${errMsg}). Повтор через 3 сек...`);
      await new Promise((resolve) => setTimeout(resolve, 3000));
      try {
        serverInfo = await getLongPollServer(groupId, token);
      } catch {
        // Повторим на следующей итерации
      }
    }
  }
}
