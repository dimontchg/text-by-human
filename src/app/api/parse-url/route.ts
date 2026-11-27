import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { parseArticleUrl } from '@/lib/files/parse-url';
import { parseUrlSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = parseUrlSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректная ссылка' },
        { status: 400 }
      );
    }

    const result = await parseArticleUrl(parsed.data.url);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Не удалось загрузить статью по ссылке';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
