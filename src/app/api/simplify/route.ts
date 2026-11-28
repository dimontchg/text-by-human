import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { simplifyText } from '@/lib/ai/simplify';
import { consumeDailyLimit, getDailyLimitStatus } from '@/lib/daily-limit';
import { extractStructureFromHtml } from '@/lib/utils';
import { simplifyRequestSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = simplifyRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Некорректный запрос' },
        { status: 400 }
      );
    }

    let limitStatus;
    if (parsed.data.skipLimit) {
      limitStatus = await getDailyLimitStatus(session.user.id);
    } else {
      // Атомарно проверяем и списываем дневной лимит (10 документов/день)
      const limitResult = await consumeDailyLimit(session.user.id);
      if (!limitResult.allowed) {
        return NextResponse.json(
          {
            error:
              'Вы использовали 10 документов сегодня. Упростите ещё раз завтра или оплатите безлимит',
            code: 'DAILY_LIMIT_EXCEEDED',
            limitStatus: limitResult.status,
          },
          { status: 429 }
        );
      }
      limitStatus = limitResult.status;
    }

    const simplifiedText = await simplifyText(
      parsed.data.text,
      parsed.data.level,
      req.signal,
      {
        userId: session.user.id,
        userEmail: session.user.email || 'unknown',
        userName: session.user.name,
      }
    );
    const structure = extractStructureFromHtml(simplifiedText);

    return NextResponse.json({
      simplifiedText,
      structure,
      limitStatus,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Не удалось упростить текст. Попробуйте позже';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
