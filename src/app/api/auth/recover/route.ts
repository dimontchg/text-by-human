import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recoverSchema } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = recoverSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Введите корректный email' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    await prisma.user.findUnique({ where: { email } });

    // TODO: подключить SMTP/почтовый сервис (Resend / Nodemailer) для отправки реальных писем сброса пароля
    return NextResponse.json({
      message:
        'Если аккаунт с таким email существует, мы отправили инструкцию по восстановлению пароля на указанную почту',
    });
  } catch {
    return NextResponse.json(
      { error: 'Не удалось обработать запрос восстановления' },
      { status: 500 }
    );
  }
}
