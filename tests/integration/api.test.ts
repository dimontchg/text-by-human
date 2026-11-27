import { getServerDateKey } from '@/lib/daily-limit';

describe('DailyLimit helpers', () => {
  it('formats server date key as YYYY-MM-DD', () => {
    const d = new Date('2026-11-25T15:30:00Z');
    const key = getServerDateKey(d);
    expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
