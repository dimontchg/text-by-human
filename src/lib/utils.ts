import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { StructureItem } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function countWords(text: string): number {
  const cleaned = text.replace(/<[^>]+>/g, ' ').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function deriveTitle(text: string, fallback = 'Новый документ'): string {
  const plain = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return fallback;
  const firstSentence = plain.split(/[.!?\n]/)[0]?.trim() || plain;
  if (firstSentence.length <= 72) return firstSentence;
  return `${firstSentence.slice(0, 69).trimEnd()}…`;
}

export function extractStructureFromHtml(html: string): StructureItem[] {
  const matches = [...html.matchAll(/<(h[23])[^>]*>(.*?)<\/\1>/gi)];
  return matches.map((m) => ({
    level: m[1].toLowerCase() === 'h2' ? 2 : 3,
    heading: m[2].replace(/<[^>]+>/g, '').trim(),
  }));
}

export function stripHtml(html: string): string {
  return html
    .replace(/<\/(p|h2|h3|li|div)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatDateRu(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
