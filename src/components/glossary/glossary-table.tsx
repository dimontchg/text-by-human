'use client';

import React from 'react';
import { BookOpen, TriangleAlert } from 'lucide-react';
import type { GlossaryItem } from '@/types';

interface GlossaryTableProps {
  items: GlossaryItem[];
  compact?: boolean;
}

export function GlossaryTable({ items, compact = false }: GlossaryTableProps) {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4 rounded-lg border border-border bg-surface">
        <BookOpen className="h-8 w-8 text-tertiary mb-3" aria-hidden="true" />
        <p className="text-[15px] text-secondary max-w-[40ch]">
          Терминов не найдено — в тексте нет специальных понятий
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Мобильный вид и узкая боковая панель: карточки в стек */}
      <div className={compact ? 'space-y-3' : 'space-y-3 md:hidden'}>
        {items.map((item, idx) => (
          <article
            key={`${item.term}-${idx}`}
            aria-label={item.term}
            className="rounded-md border border-border bg-surface p-3.5 space-y-1.5"
          >
            <div className="font-display font-semibold text-[15px] leading-snug text-primary break-words">
              {item.term}
            </div>
            {item.needsReview && (
              <div className="inline-flex items-center gap-1 rounded-sm bg-warning-bg text-warning-text px-2 py-1 text-xs font-medium">
                <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                ⚠️ требует проверки
              </div>
            )}
            <p className="text-[14px] leading-[1.55] text-secondary break-words">
              {item.definition}
            </p>
          </article>
        ))}
      </div>

      {/* Десктоп и планшет (широкий контейнер): таблица */}
      {!compact && (
        <div className="hidden md:block overflow-hidden rounded-lg border border-border bg-surface">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">Глоссарий терминов из текста</caption>
            <thead>
              <tr className="bg-sunken border-b border-border">
                <th
                  scope="col"
                  className="w-[35%] px-4 py-3 text-sm font-semibold text-secondary"
                >
                  Термин
                </th>
                <th
                  scope="col"
                  className="w-[65%] px-4 py-3 text-sm font-semibold text-secondary"
                >
                  Определение
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr
                  key={`${item.term}-${idx}`}
                  className="border-b border-border last:border-b-0 hover:bg-[#FCFAF7]"
                >
                  <td className="px-4 py-3 align-top break-words">
                    <div className="font-display font-semibold text-[16px] text-primary">
                      {item.term}
                    </div>
                    {item.needsReview && (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-warning-bg text-warning-text px-2 py-1 text-xs font-medium">
                        <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        ⚠️ требует проверки
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 align-top text-[16px] leading-[1.6] text-primary break-words">
                    {item.definition}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
