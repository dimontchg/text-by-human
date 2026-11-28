import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sanitizeAiHtml } from '@/lib/ai/sanitize';
import { extractStructureFromHtml } from '@/lib/utils';

const updateDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  simplifiedText: z.string().trim().min(1).optional(),
});

export async function GET(
  _req: Request,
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

  return NextResponse.json({ document });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Документ не найден' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
    }

    const sanitizedHtml = parsed.data.simplifiedText
      ? sanitizeAiHtml(parsed.data.simplifiedText)
      : undefined;

    const document = await prisma.document.update({
      where: { id },
      data: {
        ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
        ...(sanitizedHtml !== undefined
          ? {
              simplifiedText: sanitizedHtml,
              structure: extractStructureFromHtml(sanitizedHtml) as unknown as Prisma.InputJsonValue,
            }
          : {}),
      },
    });

    return NextResponse.json({ document });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить изменения' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Документ не найден' }, { status: 404 });
  }

  await prisma.document.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
