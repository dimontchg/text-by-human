'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';

interface OfflineBannerProps {
  isOnline: boolean;
}

export function OfflineBanner({ isOnline }: OfflineBannerProps) {
  if (isOnline) return null;

  return (
    <div
      role="alert"
      className="rounded-lg border border-warning-border bg-warning-bg p-4 flex items-start gap-3"
    >
      <WifiOff className="h-5 w-5 text-warning-text shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <h2 className="font-display font-semibold text-[16px] text-warning-text">
          Нет подключения к интернету
        </h2>
        <p className="text-[15px] text-primary mt-1">
          Нет подключения к интернету. Проверьте соединение. Обработка новых текстов недоступна, но
          вы можете открыть последние 3 документа из истории.
        </p>
      </div>
    </div>
  );
}
