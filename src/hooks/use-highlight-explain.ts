'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface HighlightState {
  selectedText: string;
  explanation: string | null;
  loading: boolean;
  error: string | null;
  rect: { top: number; left: number; width: number; bottom: number } | null;
}

export function useHighlightExplain(containerRef: React.RefObject<HTMLElement | null>) {
  const [state, setState] = useState<HighlightState>({
    selectedText: '',
    explanation: null,
    loading: false,
    error: null,
    rect: null,
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const close = useCallback(() => {
    abortRef.current?.abort();
    setState({
      selectedText: '',
      explanation: null,
      loading: false,
      error: null,
      rect: null,
    });
  }, []);

  const fetchExplanation = useCallback(async (selectedText: string, contextText?: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((prev) => ({ ...prev, loading: true, error: null, explanation: null }));

    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selection: selectedText,
          context: contextText?.slice(0, 2000),
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Не удалось получить объяснение');
      }
      setState((prev) => ({
        ...prev,
        loading: false,
        explanation: data.explanation as string,
      }));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Не удалось получить объяснение',
      }));
    }
  }, []);

  useEffect(() => {
    const handleSelectionEnd = () => {
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) return;

        const text = selection.toString().trim();
        if (!text || text.length < 2 || text.length > 500) return;

        const container = containerRef.current;
        if (!container) return;

        const anchorNode = selection.anchorNode;
        const focusNode = selection.focusNode;
        if (!anchorNode || !focusNode) return;
        if (!container.contains(anchorNode) || !container.contains(focusNode)) return;

        const range = selection.getRangeAt(0);
        const bounding = range.getBoundingClientRect();
        if (!bounding || (bounding.width === 0 && bounding.height === 0)) return;

        setState({
          selectedText: text,
          explanation: null,
          loading: true,
          error: null,
          rect: {
            top: bounding.top,
            left: bounding.left,
            width: bounding.width,
            bottom: bounding.bottom,
          },
        });

        fetchExplanation(text, container.textContent || undefined);
      }, 250);
    };

    document.addEventListener('mouseup', handleSelectionEnd);
    document.addEventListener('touchend', handleSelectionEnd);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener('mouseup', handleSelectionEnd);
      document.removeEventListener('touchend', handleSelectionEnd);
    };
  }, [containerRef, fetchExplanation]);

  const retry = useCallback(() => {
    if (state.selectedText) {
      fetchExplanation(state.selectedText, containerRef.current?.textContent || undefined);
    }
  }, [state.selectedText, containerRef, fetchExplanation]);

  return {
    ...state,
    isOpen: Boolean(state.selectedText && state.rect),
    close,
    retry,
  };
}
