'use client';

import React, { useEffect, useRef } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HighlightExplainPopupProps {
  isOpen: boolean;
  selectedText: string;
  explanation: string | null;
  loading: boolean;
  error: string | null;
  rect: { top: number; left: number; width: number; bottom: number } | null;
  onClose: () => void;
  onRetry: () => void;
}

export function HighlightExplainPopup({
  isOpen,
  selectedText,
  explanation,
  loading,
  error,
  rect,
  onClose,
  onRetry,
}: HighlightExplainPopupProps) {
  const popupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 50);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !rect) return null;

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const isMobile = viewportWidth < 768;

  let desktopStyle: React.CSSProperties = {};
  if (!isMobile) {
    const popupWidth = 360;
    const centerLeft = rect.left + rect.width / 2 - popupWidth / 2;
    const clampedLeft = Math.max(8, Math.min(viewportWidth - popupWidth - 8, centerLeft));
    const placeAbove = rect.top > 200;
    desktopStyle = {
      position: 'fixed',
      left: `${clampedLeft}px`,
      width: `${popupWidth}px`,
      ...(placeAbove
        ? { bottom: `${window.innerHeight - rect.top + 8}px` }
        : { top: `${rect.bottom + 8}px` }),
    };
  }

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-modal="false"
      aria-label="Объяснение выделенного фрагмента"
      style={isMobile ? undefined : desktopStyle}
      className={
        isMobile
          ? 'fixed inset-x-0 bottom-0 z-[300] bg-surface rounded-t-xl border-t border-border shadow-lg p-5 pb-8'
          : 'z-[300] bg-surface rounded-xl border border-border shadow-md p-4'
      }
    >
      {isMobile && (
        <div className="w-10 h-1 bg-border-strong rounded-full mx-auto mb-3" aria-hidden="true" />
      )}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-display font-semibold text-sm text-secondary">
          Простыми словами
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть объяснение"
          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-secondary hover:bg-sunken hover:text-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs text-secondary truncate mb-2" title={selectedText}>
        «{selectedText}»
      </p>

      <div aria-live="polite" className="text-[16px] leading-[1.6] text-primary">
        {loading && (
          <div className="space-y-2 py-1">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-4/5" />
            <span className="text-xs text-secondary">Объясняем…</span>
          </div>
        )}

        {error && !loading && (
          <div className="space-y-2">
            <p className="text-sm text-danger-text">{error}</p>
            <Button variant="ghost" onClick={onRetry} className="h-10 px-3">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Повторить
            </Button>
          </div>
        )}

        {explanation && !loading && <p>{explanation}</p>}
      </div>
    </div>
  );
}
