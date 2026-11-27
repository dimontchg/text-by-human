import { MAX_PAGES } from '@/lib/validation';

export interface ParsedFileResult {
  text: string;
  pageCount: number;
}

export async function parsePdfBuffer(buffer: Buffer): Promise<ParsedFileResult> {
  try {
    // Динамический импорт pdf-parse во избежание проблем со сборкой Next.js
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);
    const pageCount = data.numpages || 1;

    if (pageCount > MAX_PAGES) {
      throw new Error(
        `Файл PDF содержит ${pageCount} страниц. Максимально допустимый объём — ${MAX_PAGES} страниц`
      );
    }

    const text = (data.text || '').replace(/\r\n/g, '\n').trim();
    if (!text || text.length < 10) {
      throw new Error(
        'Не удалось извлечь текст из PDF. Возможно, документ состоит из сканов — попробуйте загрузить фото страницы'
      );
    }

    return { text, pageCount };
  } catch (error) {
    if (error instanceof Error && error.message.includes('страниц')) {
      throw error;
    }
    if (error instanceof Error && error.message.includes('Не удалось извлечь')) {
      throw error;
    }
    throw new Error('Не удалось извлечь текст из PDF');
  }
}
