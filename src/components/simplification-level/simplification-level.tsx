'use client';

import React from 'react';
import { CircleCheck } from 'lucide-react';
import type { SimplificationLevel } from '@/types';
import { cn } from '@/lib/utils';

interface SimplificationLevelProps {
  value: SimplificationLevel;
  onChange: (level: SimplificationLevel) => void;
  disabled?: boolean;
}

const LEVELS: Array<{
  id: SimplificationLevel;
  label: string;
  description: string;
}> = [
  {
    id: 'beginner',
    label: 'Для новичка',
    description: 'Простые слова, короткие фразы, всё объяснено',
  },
  {
    id: 'student',
    label: 'Студент',
    description: 'Умеренно проще, термины — в глоссарии',
  },
  {
    id: 'concise',
    label: 'Коротко и по делу',
    description: 'Сжатый пересказ тезисами',
  },
];

export function SimplificationLevelSelector({
  value,
  onChange,
  disabled,
}: SimplificationLevelProps) {
  return (
    <div className="space-y-2">
      <span
        id="simplification-level-label"
        className="block font-body font-medium text-sm text-primary"
      >
        Уровень упрощения
      </span>
      <div
        role="radiogroup"
        aria-labelledby="simplification-level-label"
        className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-0 md:rounded-md md:overflow-hidden md:border md:border-border-strong"
      >
        {LEVELS.map((item, idx) => {
          const selected = value === item.id;
          return (
            <label
              key={item.id}
              className={cn(
                'relative flex items-center justify-between gap-2 min-h-[64px] px-4 py-3 cursor-pointer transition-colors select-none',
                'rounded-md md:rounded-none border md:border-0',
                idx > 0 && 'md:border-l md:border-border-strong',
                selected
                  ? 'bg-accent-tint border-2 border-accent md:ring-2 md:ring-inset md:ring-accent'
                  : 'bg-surface border-border-strong hover:bg-sunken',
                disabled && 'opacity-60 cursor-not-allowed bg-sunken'
              )}
            >
              <input
                type="radio"
                name="simplificationLevel"
                value={item.id}
                checked={selected}
                disabled={disabled}
                onChange={() => onChange(item.id)}
                className="sr-only"
              />
              <div className="min-w-0">
                <div
                  className={cn(
                    'font-display font-semibold text-[16px] leading-tight',
                    selected ? 'text-accent' : 'text-primary'
                  )}
                >
                  {item.label}
                </div>
                <div className="text-[13px] text-secondary mt-0.5 leading-snug">
                  {item.description}
                </div>
              </div>
              {selected && (
                <CircleCheck className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
