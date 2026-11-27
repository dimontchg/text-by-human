import { createWorker } from 'tesseract.js';
import type { ParsedFileResult } from './parse-pdf';

export async function ocrImageBuffer(buffer: Buffer): Promise<ParsedFileResult> {
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  try {
    worker = await createWorker('rus+eng');
    const {
      data: { text },
    } = await worker.recognize(buffer);

    const cleaned = (text || '').replace(/\r\n/g, '\n').trim();
    if (!cleaned || cleaned.length < 5) {
      throw new Error(
        'Не удалось распознать текст на изображении. Попробуйте сделать более чёткое фото при хорошем освещении'
      );
    }

    return { text: cleaned, pageCount: 1 };
  } catch (error) {
    if (error instanceof Error && error.message.includes('распознать')) {
      throw error;
    }
    throw new Error('Не удалось распознать текст на изображении');
  } finally {
    if (worker) {
      await worker.terminate().catch(() => undefined);
    }
  }
}
