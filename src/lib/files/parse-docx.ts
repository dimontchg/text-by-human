import mammoth from 'mammoth';
import { MAX_PAGES } from '@/lib/validation';
import type { ParsedFileResult } from './parse-pdf';

const CHARS_PER_PAGE_ESTIMATE = 2500;

export async function parseDocxBuffer(buffer: Buffer): Promise<ParsedFileResult> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = (result.value || '').replace(/\r\n/g, '\n').trim();

    if (!text || text.length < 10) {
      throw new Error('Не удалось извлечь текст из DOCX — документ пустой');
    }

    const estimatedPages = Math.max(1, Math.ceil(text.length / CHARS_PER_PAGE_ESTIMATE));
    if (estimatedPages > MAX_PAGES) {
      throw new Error(
        `Документ DOCX слишком большой (около ${estimatedPages} страниц). Максимум — ${MAX_PAGES} страниц`
      );
    }

    return { text, pageCount: estimatedPages };
  } catch (error) {
    if (error instanceof Error && error.message.includes('DOCX')) {
      throw error;
    }
    throw new Error('Не удалось извлечь текст из DOCX');
  }
}
