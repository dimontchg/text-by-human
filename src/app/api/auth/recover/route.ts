import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isMailConfigured, sendPasswordResetEmail } from '@/lib/mail';
import { recoverSchema } from '@/lib/validation';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 час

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

    if (!isMailConfigured()) {
      return NextResponse.json(
        {
          error:
            'Отправка писем пока не настроена на сервере (отсутствуют SMTP_USER и SMTP_PASS)',
        },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
        },
      });

      const baseUrl = (process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '');
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

      await sendPasswordResetEmail({
        to: user.email,
        resetUrl,
      });
    }

    return NextResponse.json({
      message:
        'Если аккаунт с таким email существует, мы отправили письмо со ссылкой для сброса пароля',
    });
  } catch {
    return NextResponse.json(
      { error: 'Не удалось отправить письмо для восстановления пароля' },
      { status: 500 }
    );
  }
}
