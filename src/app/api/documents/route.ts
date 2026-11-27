import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { countWords, deriveTitle } from '@/lib/utils';
import { createDocumentSchema } from '@/lib/validation';

const PAGE_SIZE = 12;

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get('page') || '1') || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.document.count({ where: { userId: session.user.id } }),
  ]);

  return NextResponse.json({
    documents,
    pagination: {
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    },
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createDocumentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректные данные документа' },
        { status: 400 }
      );
    }

    const title =
      parsed.data.title ||
      deriveTitle(parsed.data.simplifiedText) ||
      deriveTitle(parsed.data.originalText);

    const document = await prisma.document.create({
      data: {
        userId: session.user.id,
        title,
        originalText: parsed.data.originalText,
        sourceType: parsed.data.sourceType,
        sourceFileUrl: parsed.data.sourceFileUrl ?? null,
        sourceUrl: parsed.data.sourceUrl ?? null,
        simplifiedText: parsed.data.simplifiedText,
        glossary: parsed.data.glossary,
        factChecks: parsed.data.factChecks,
        structure: parsed.data.structure,
        simplificationLevel: parsed.data.simplificationLevel,
        wordCount: countWords(parsed.data.originalText),
      },
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить документ' }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  await prisma.document.deleteMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ deletedAll: true });
}
