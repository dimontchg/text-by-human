'use client';

import React from 'react';
import { CircleCheck, CircleX, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { FactCheckItem, FactStatus, FactType } from '@/types';
import { cn } from '@/lib/utils';

interface FactCheckListProps {
  items: FactCheckItem[];
}

const FACT_TYPE_LABELS: Record<FactType, string> = {
  number: 'число',
  date: 'дата',
  name: 'имя',
  organization: 'организация',
  drug: 'препарат',
  law: 'закон',
  formula: 'формула',
  contract_reference: 'пункт договора',
  other: 'факт',
};

const STATUS_META: Record<
  FactStatus,
  {
    label: string;
    borderClass: string;
    textClass: string;
    bgClass: string;
    Icon: typeof CircleCheck;
  }
> = {
  kept: {
    label: 'Сохранён',
    borderClass: 'border-l-success-text',
    textClass: 'text-success-text',
    bgClass: 'bg-success-bg',
    Icon: CircleCheck,
  },
  lost: {
    label: 'Потерян',
    borderClass: 'border-l-danger-text',
    textClass: 'text-danger-text',
    bgClass: 'bg-danger-bg',
    Icon: CircleX,
  },
  changed: {
    label: 'Изменён',
    borderClass: 'border-l-warning-text',
    textClass: 'text-warning-text',
    bgClass: 'bg-warning-bg',
    Icon: TriangleAlert,
  },
};

export function FactCheckList({ items }: FactCheckListProps) {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4 rounded-lg border border-border bg-surface">
        <ShieldCheck className="h-8 w-8 text-tertiary mb-3" aria-hidden="true" />
        <div className="font-display font-semibold text-[18px] text-primary">Факты не найдены</div>
        <p className="text-[15px] text-secondary mt-1 max-w-[40ch]">
          В тексте нет чисел, дат и имён
        </p>
      </div>
    );
  }

  const keptCount = items.filter((i) => i.status === 'kept').length;
  const changedCount = items.filter((i) => i.status === 'changed').length;
  const lostItems = items.filter((i) => i.status === 'lost');
  const otherItems = items.filter((i) => i.status !== 'lost');

  const renderCard = (item: FactCheckItem, idx: number) => {
    const meta = STATUS_META[item.status];
    const StatusIcon = meta.Icon;

    return (
      <div
        key={`${item.fact}-${idx}`}
        className={cn(
          'rounded-md border border-border border-l-[3px] p-3 md:px-4 bg-surface',
          meta.borderClass,
          item.status === 'lost' && 'bg-danger-bg/40 border-danger-border'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <StatusIcon
              className={cn('h-5 w-5 shrink-0 mt-0.5', meta.textClass)}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="font-medium text-[16px] text-primary tabular-nums break-words">
                {item.fact}
              </div>
              <div className={cn('text-[13px] font-medium mt-0.5', meta.textClass)}>
                {meta.label}
              </div>
              {item.note && item.status !== 'kept' && (
                <p className="text-sm text-secondary mt-1">{item.note}</p>
              )}
            </div>
          </div>
          <span className="shrink-0 rounded-sm bg-sunken px-2 py-0.5 text-xs text-secondary">
            {FACT_TYPE_LABELS[item.type] || 'факт'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {lostItems.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-bg p-4 flex items-start gap-3"
        >
          <CircleX className="h-5 w-5 text-danger-text shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[15px] text-danger-text font-medium">
            {lostItems.length}{' '}
            {lostItems.length === 1 ? 'факт потерян' : 'фактов потеряно'} при упрощении. Проверьте
            текст по оригиналу.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 bg-sunken rounded-md px-4 py-3">
        <span className="font-medium text-[15px] text-primary">
          Сохранено {keptCount} из {items.length} фактов
        </span>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-full bg-success-bg text-success-text px-2.5 py-1">
            🟢 {keptCount}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg text-warning-text px-2.5 py-1">
            🟡 {changedCount}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-danger-bg text-danger-text px-2.5 py-1">
            🔴 {lostItems.length}
          </span>
        </div>
      </div>

      {lostItems.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-display font-semibold text-sm text-danger-text uppercase tracking-wide">
            Требует внимания
          </h3>
          <div className="space-y-2">{lostItems.map(renderCard)}</div>
        </div>
      )}

      <div className="space-y-2">{otherItems.map(renderCard)}</div>
    </div>
  );
}
