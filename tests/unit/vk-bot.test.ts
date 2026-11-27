import { handleVkIncomingText } from '@/lib/vk/bot';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    aiUsageLog: {
      findMany: jest.fn(),
    },
  },
}));

describe('VK Long Poll bot commands', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('formats recent AI requests with user, time, and tokens', async () => {
    (prisma.aiUsageLog.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'log-1',
        userEmail: 'student@example.com',
        userName: 'Алексей',
        action: 'simplify',
        model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        promptTokens: 120,
        completionTokens: 280,
        totalTokens: 400,
        createdAt: new Date('2026-11-26T12:00:00Z'),
      },
    ]);

    const reply = await handleVkIncomingText('статистика');
    expect(reply).toContain('Алексей (student@example.com)');
    expect(reply).toContain('Упрощение текста');
    expect(reply).toContain('400');
    expect(reply).toContain('вход: 120');
    expect(reply).toContain('выход: 280');
  });

  it('returns today summary with total tokens', async () => {
    (prisma.aiUsageLog.findMany as jest.Mock).mockResolvedValue([
      {
        userEmail: 'student@example.com',
        promptTokens: 50,
        completionTokens: 100,
        totalTokens: 150,
      },
      {
        userEmail: 'other@example.com',
        promptTokens: 25,
        completionTokens: 75,
        totalTokens: 100,
      },
    ]);

    const reply = await handleVkIncomingText('сегодня');
    expect(reply).toContain('Всего запросов к ИИ: 2');
    expect(reply).toContain('Уникальных пользователей: 2');
    expect(reply).toContain('Потрачено токенов: 250');
  });

  it('returns help text on /help', async () => {
    const reply = await handleVkIncomingText('/help');
    expect(reply).toContain('статистика');
    expect(reply).toContain('сегодня');
  });
});
