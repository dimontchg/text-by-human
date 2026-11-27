'use client';

import React, { useRef, useState } from 'react';
import { AlignLeft, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComparisonViewProps {
  simplifiedHtml: string;
  originalText: string;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

export function ComparisonView({
  simplifiedHtml,
  originalText,
  contentRef,
}: ComparisonViewProps) {
  const [activeTab, setActiveTab] = useState<'simple' | 'original'>('simple');
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta < 0 && activeTab === 'simple') setActiveTab('original');
    if (delta > 0 && activeTab === 'original') setActiveTab('simple');
  };

  return (
    <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div
        role="tablist"
        aria-label="Режим просмотра текста"
        className="flex border-b border-border mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'simple'}
          aria-controls="panel-simple"
          id="tab-simple"
          onClick={() => setActiveTab('simple')}
          className={cn(
            'focus-inset flex-1 md:flex-none md:min-w-[160px] h-[48px] px-4 inline-flex items-center justify-center gap-2 text-[16px] border-b-2 transition-colors',
            activeTab === 'simple'
              ? 'border-accent text-primary font-semibold'
              : 'border-transparent text-secondary font-medium hover:text-primary hover:border-border-strong'
          )}
        >
          <AlignLeft className="h-4 w-4" aria-hidden="true" />
          Просто
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'original'}
          aria-controls="panel-original"
          id="tab-original"
          onClick={() => setActiveTab('original')}
          className={cn(
            'focus-inset flex-1 md:flex-none md:min-w-[160px] h-[48px] px-4 inline-flex items-center justify-center gap-2 text-[16px] border-b-2 transition-colors',
            activeTab === 'original'
              ? 'border-accent text-primary font-semibold'
              : 'border-transparent text-secondary font-medium hover:text-primary hover:border-border-strong'
          )}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Оригинал
        </button>
      </div>

      <div ref={contentRef}>
        {activeTab === 'simple' ? (
          <div
            id="panel-simple"
            role="tabpanel"
            aria-labelledby="tab-simple"
            className="simplified-text bg-surface rounded-lg border border-border p-5 md:p-6 text-base text-primary"
            dangerouslySetInnerHTML={{ __html: simplifiedHtml }}
          />
        ) : (
          <div
            id="panel-original"
            role="tabpanel"
            aria-labelledby="tab-original"
            className="original-text bg-sunken rounded-lg border border-border border-l-[3px] border-l-border-strong p-5 md:p-6 text-base text-secondary whitespace-pre-wrap"
          >
            {originalText.split(/\n\s*\n/).map((para, index) => (
              <p key={index} className="mb-4 last:mb-0">
                {para}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
