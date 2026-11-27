'use client';

import { create } from 'zustand';
import type { DocumentRecord, SimplificationLevel, SourceType } from '@/types';

interface DraftState {
  text: string;
  sourceType: SourceType;
  sourceFileUrl: string | null;
  sourceUrl: string | null;
  title: string;
  level: SimplificationLevel;
  currentResult: DocumentRecord | null;
  setText: (text: string) => void;
  setSource: (params: {
    sourceType: SourceType;
    sourceFileUrl?: string | null;
    sourceUrl?: string | null;
    title?: string;
  }) => void;
  setLevel: (level: SimplificationLevel) => void;
  setCurrentResult: (doc: DocumentRecord | null) => void;
  resetDraft: () => void;
}

export const useDocumentStore = create<DraftState>((set) => ({
  text: '',
  sourceType: 'text',
  sourceFileUrl: null,
  sourceUrl: null,
  title: '',
  level: 'student',
  currentResult: null,
  setText: (text) => set({ text }),
  setSource: ({ sourceType, sourceFileUrl = null, sourceUrl = null, title = '' }) =>
    set({ sourceType, sourceFileUrl, sourceUrl, title }),
  setLevel: (level) => set({ level }),
  setCurrentResult: (currentResult) => set({ currentResult }),
  resetDraft: () =>
    set({
      text: '',
      sourceType: 'text',
      sourceFileUrl: null,
      sourceUrl: null,
      title: '',
    }),
}));
