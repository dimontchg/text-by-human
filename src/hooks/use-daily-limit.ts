'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DailyLimitStatus } from '@/types';
import { DAILY_LIMIT_MAX } from '@/lib/validation';

export function useDailyLimit() {
  const [status, setStatus] = useState<DailyLimitStatus>({
    used: 0,
    limit: DAILY_LIMIT_MAX,
    remaining: DAILY_LIMIT_MAX,
    date: '',
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/daily-limit', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as DailyLimitStatus;
        setStatus(data);
      }
    } catch {
      // Оффлайн или временная ошибка сети
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { status, setStatus, loading, refresh };
}
