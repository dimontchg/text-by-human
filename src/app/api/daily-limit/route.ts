import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getDailyLimitStatus } from '@/lib/daily-limit';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const status = await getDailyLimitStatus(session.user.id);
    return NextResponse.json(status);
  } catch {
    return NextResponse.json(
      { error: 'Не удалось получить информацию о лимите' },
      { status: 500 }
    );
  }
}
