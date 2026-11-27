'use client';

import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProgressBarProps {
  visible: boolean;
  progress: number;
  stageLabel: string;
  onCancel: () => void;
}

export function ProgressBar({ visible, progress, stageLabel, onCancel }: ProgressBarProps) {
  if (!visible) return null;

  return (
    <div
      className="sticky top-[56px] md:top-[64px] z-[200] bg-surface border-b border-border px-4 py-3 shadow-sm"
      role="region"
      aria-label="Ход обработки текста"
    >
      <div className="max-w-[1120px] mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body font-medium text-[15px] text-primary truncate">
              Обрабатываем ваш текст… Не закрывайте страницу
            </span>
            <span className="text-sm font-medium tabular-nums text-secondary" aria-hidden="true">
              {progress}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Обработка текста"
            className="w-full h-1.5 bg-[#E8E2DA] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-accent rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p aria-live="polite" className="text-[13px] text-secondary">
            {stageLabel}
          </p>
        </div>

        <Button variant="ghost" onClick={onCancel} className="shrink-0">
          <X className="h-4 w-4" aria-hidden="true" />
          Отмена
        </Button>
      </div>
    </div>
  );
}
