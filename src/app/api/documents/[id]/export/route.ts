import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { buildDocxBuffer } from '@/lib/files/export-docx';
import { stripHtml } from '@/lib/utils';
import type { GlossaryItem } from '@/types';

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  const { id } = await context.params;
  const document = await prisma.document.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!document) {
    return NextResponse.json({ error: 'Документ не найден' }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const format = searchParams.get('format') === 'txt' ? 'txt' : 'docx';
  const glossary = (Array.isArray(document.glossary) ? document.glossary : []) as unknown as GlossaryItem[];

  if (format === 'txt') {
    const lines = [
      document.title,
      '='.repeat(Math.min(60, document.title.length)),
      '',
      stripHtml(document.simplifiedText),
      '',
    ];

    if (glossary.length > 0) {
      lines.push('Глоссарий терминов:', '');
      for (const item of glossary) {
        lines.push(`• ${item.term} — ${item.definition}`);
      }
      lines.push('');
    }

    lines.push(
      'Это ИИ-пересказ, не юридическая/медицинская консультация. Проверяйте важные данные по оригиналу.'
    );

    return new NextResponse(lines.join('\n'), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="text-by-human-${document.id}.txt"`,
      },
    });
  }

  const buffer = await buildDocxBuffer({
    title: document.title,
    simplifiedHtml: document.simplifiedText,
    glossary,
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="text-by-human-${document.id}.docx"`,
    },
  });
}
