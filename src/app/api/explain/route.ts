import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { explainSelection } from '@/lib/ai/explain';
import { explainRequestSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = explainRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Выделите фрагмент текста' },
        { status: 400 }
      );
    }

    const explanation = await explainSelection(
      parsed.data.selection,
      parsed.data.context,
      req.signal,
      {
        userId: session.user.id,
        userEmail: session.user.email || 'unknown',
        userName: session.user.name,
      }
    );
    return NextResponse.json({ explanation });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Не удалось получить объяснение';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
