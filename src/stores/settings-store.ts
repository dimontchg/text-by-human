'use client';

import { create } from 'zustand';

interface SettingsState {
  fontSize: number;
  dyslexiaMode: boolean;
  hydrated: boolean;
  setFontSize: (fontSize: number) => void;
  setDyslexiaMode: (dyslexiaMode: boolean) => void;
  hydrateFromUser: (fontSize?: number, dyslexiaMode?: boolean) => void;
}

export function applyAccessibilityToDom(fontSize: number, dyslexiaMode: boolean) {
  if (typeof document === 'undefined') return;
  const clamped = Math.min(2.0, Math.max(1.0, fontSize));
  document.documentElement.style.setProperty('--user-font-scale', String(clamped));
  document.body.classList.toggle('dyslexia', dyslexiaMode);
}

export const useSettingsStore = create<SettingsState>((set) => ({
  fontSize: 1.0,
  dyslexiaMode: false,
  hydrated: false,
  setFontSize: (fontSize) => {
    const clamped = Math.min(2.0, Math.max(1.0, fontSize));
    applyAccessibilityToDom(clamped, useSettingsStore.getState().dyslexiaMode);
    set({ fontSize: clamped });
  },
  setDyslexiaMode: (dyslexiaMode) => {
    applyAccessibilityToDom(useSettingsStore.getState().fontSize, dyslexiaMode);
    set({ dyslexiaMode });
  },
  hydrateFromUser: (fontSize = 1.0, dyslexiaMode = false) => {
    const clamped = Math.min(2.0, Math.max(1.0, fontSize));
    applyAccessibilityToDom(clamped, dyslexiaMode);
    set({ fontSize: clamped, dyslexiaMode, hydrated: true });
  },
}));
