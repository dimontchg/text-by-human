'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface DailyLimitChipProps {
  used: number;
  limit: number;
  className?: string;
}

export function DailyLimitChip({ used, limit, className }: DailyLimitChipProps) {
  const isWarning = used >= 8 && used < limit;
  const isDanger = used >= limit;

  return (
    <Link
      href="/profile"
      aria-label={`Использовано ${used} документов из ${limit} сегодня`}
      className={cn(
        'inline-flex items-center px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors min-h-[36px]',
        isDanger
          ? 'bg-danger-bg text-danger-text border border-danger-border'
          : isWarning
            ? 'bg-warning-bg text-warning-text border border-warning-border'
            : 'bg-sunken text-primary hover:bg-border',
        className
      )}
    >
      {used} из {limit} сегодня
    </Link>
  );
}
