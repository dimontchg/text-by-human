import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkContentFilter } from '@/lib/ai/content-filter';
import { contentFilterRequestSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = contentFilterRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректный запрос' },
        { status: 400 }
      );
    }

    const result = await checkContentFilter(parsed.data.text, req.signal, {
      userId: session.user.id,
      userEmail: session.user.email || 'unknown',
      userName: session.user.name,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ошибка проверки контента';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
