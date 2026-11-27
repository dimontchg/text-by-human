'use client';

import React from 'react';
import { CircleX, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  onReset?: () => void;
}

export function ErrorState({ message, onRetry, onReset }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger-border bg-danger-bg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <CircleX className="h-5 w-5 text-danger-text shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="font-display font-semibold text-[16px] text-danger-text">
            Не удалось обработать текст
          </h2>
          <p className="text-[15px] text-primary mt-1">{message}</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Повторить
          </Button>
        )}
        {onReset && (
          <Button variant="ghost" onClick={onReset}>
            Новый текст
          </Button>
        )}
      </div>
    </div>
  );
}
