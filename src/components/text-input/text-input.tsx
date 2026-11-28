'use client';

import React from 'react';
import { CircleX } from 'lucide-react';
import { MAX_TEXT_LENGTH } from '@/lib/validation';
import { cn } from '@/lib/utils';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function TextInput({ value, onChange, disabled }: TextInputProps) {
  const length = value.length;
  const isOverLimit = length > MAX_TEXT_LENGTH;
  const isNearLimit = length >= MAX_TEXT_LENGTH * 0.9;
  const excess = length - MAX_TEXT_LENGTH;

  return (
    <div className="space-y-2">
      <label
        htmlFor="source-text-input"
        className="block font-body font-medium text-sm text-primary"
      >
        Текст для упрощения
      </label>
      <textarea
        id="source-text-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Вставьте текст, который нужно упростить. До 50 000 символов"
        aria-invalid={isOverLimit}
        aria-describedby={isOverLimit ? 'text-input-error' : 'text-input-counter'}
        className={cn(
          'w-full min-h-[220px] md:min-h-[280px] p-4 rounded-md font-body text-md leading-[1.5] text-primary placeholder:text-secondary resize-y transition-colors',
          isOverLimit
            ? 'bg-[#FFFBFB] border-2 border-danger-text'
            : 'bg-surface border border-border-strong hover:border-tertiary focus:border-2 focus:border-accent',
          disabled && 'bg-sunken text-tertiary cursor-not-allowed'
        )}
      />
      <div className="flex items-start justify-between gap-4">
        <div className="min-h-[20px]">
          {isOverLimit && (
            <p
              id="text-input-error"
              role="alert"
              className="flex items-center gap-1.5 text-sm font-medium text-danger-text"
            >
              <CircleX className="h-4 w-4 shrink-0" aria-hidden="true" />
              Текст длиннее 50 000 символов. Сократите его на {excess.toLocaleString('ru-RU')}{' '}
              символов
            </p>
          )}
        </div>
        <span
          id="text-input-counter"
          aria-live={isNearLimit ? 'polite' : 'off'}
          className={cn(
            'text-xs tabular-nums shrink-0',
            isOverLimit ? 'text-danger-text font-semibold' : 'text-secondary'
          )}
        >
          {length.toLocaleString('ru-RU')} / {MAX_TEXT_LENGTH.toLocaleString('ru-RU')}
        </span>
      </div>
    </div>
  );
}
