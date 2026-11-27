import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { extractTerms } from '@/lib/ai/extract-terms';
import { extractTermsRequestSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = extractTermsRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректный запрос' },
        { status: 400 }
      );
    }

    const glossary = await extractTerms(parsed.data.text, req.signal, {
      userId: session.user.id,
      userEmail: session.user.email || 'unknown',
      userName: session.user.name,
    });
    return NextResponse.json({ glossary });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Не удалось составить глоссарий';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
