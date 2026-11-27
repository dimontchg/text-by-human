import { prisma } from '@/lib/prisma';
import { DAILY_LIMIT_MAX } from '@/lib/validation';
import type { DailyLimitStatus } from '@/types';

export function getServerDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getDailyLimitStatus(userId: string): Promise<DailyLimitStatus> {
  const date = getServerDateKey();
  const record = await prisma.dailyLimit.findUnique({
    where: {
      userId_date: { userId, date },
    },
  });

  const used = record?.count ?? 0;
  return {
    used,
    limit: DAILY_LIMIT_MAX,
    remaining: Math.max(0, DAILY_LIMIT_MAX - used),
    date,
  };
}

/**
 * Атомарный инкремент дневного лимита в транзакции.
 * Защищает от гонок при одновременных запросах.
 */
export async function consumeDailyLimit(
  userId: string
): Promise<{ allowed: boolean; status: DailyLimitStatus }> {
  const date = getServerDateKey();

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.dailyLimit.findUnique({
      where: { userId_date: { userId, date } },
    });

    if (existing && existing.count >= DAILY_LIMIT_MAX) {
      return {
        allowed: false,
        used: existing.count,
      };
    }

    const updated = await tx.dailyLimit.upsert({
      where: { userId_date: { userId, date } },
      create: { userId, date, count: 1 },
      update: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      used: updated.count,
    };
  });

  return {
    allowed: result.allowed,
    status: {
      used: result.used,
      limit: DAILY_LIMIT_MAX,
      remaining: Math.max(0, DAILY_LIMIT_MAX - result.used),
      date,
    },
  };
}
