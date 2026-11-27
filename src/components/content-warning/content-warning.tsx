'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ContentWarningProps {
  message: string;
  onReset: () => void;
}

export function ContentWarning({ message, onReset }: ContentWarningProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger-border bg-danger-bg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-danger-text shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="font-display font-semibold text-[16px] text-danger-text">
            Контент не может быть обработан
          </h2>
          <p className="text-[15px] text-primary mt-1">{message}</p>
        </div>
      </div>
      <Button variant="secondary" onClick={onReset} className="shrink-0">
        Попробовать другой текст
      </Button>
    </div>
  );
}
