import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { parsePdfBuffer } from '@/lib/files/parse-pdf';
import { parseDocxBuffer } from '@/lib/files/parse-docx';
import { ocrImageBuffer } from '@/lib/files/ocr-image';
import { saveUploadedFile } from '@/lib/files/storage';

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Файл не передан' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Файл слишком большой. Максимальный размер — 15 МБ' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    let sourceType: 'pdf' | 'docx' | 'image';
    let parsed: { text: string; pageCount: number };

    if (name.endsWith('.pdf') || type === 'application/pdf') {
      sourceType = 'pdf';
      parsed = await parsePdfBuffer(buffer);
    } else if (
      name.endsWith('.docx') ||
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      sourceType = 'docx';
      parsed = await parseDocxBuffer(buffer);
    } else if (
      name.endsWith('.jpg') ||
      name.endsWith('.jpeg') ||
      name.endsWith('.png') ||
      type === 'image/jpeg' ||
      type === 'image/png'
    ) {
      sourceType = 'image';
      parsed = await ocrImageBuffer(buffer);
    } else {
      return NextResponse.json(
        { error: 'Неподдерживаемый формат. Загрузите PDF, DOCX, JPG или PNG' },
        { status: 400 }
      );
    }

    const sourceFileUrl = await saveUploadedFile(buffer, file.name);

    return NextResponse.json({
      text: parsed.text,
      pageCount: parsed.pageCount,
      sourceType,
      sourceFileUrl,
      fileName: file.name,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Не удалось обработать файл';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
