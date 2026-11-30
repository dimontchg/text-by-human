import nodemailer from 'nodemailer';

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
}): Promise<void> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    throw new Error('Почтовый сервис не настроен: добавьте SMTP_USER и SMTP_PASS');
  }

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || '465');
  const from = (process.env.SMTP_FROM || `"Текст по-человечески" <${user}>`).trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: params.to,
    subject: 'Восстановление пароля — Текст по-человечески',
    text: [
      'Вы запросили восстановление пароля на сайте «Текст по-человечески».',
      '',
      `Перейдите по ссылке, чтобы задать новый пароль (ссылка действует 1 час):`,
      params.resetUrl,
      '',
      'Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.',
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1A1D21; max-width: 520px;">
        <h2 style="margin-bottom: 12px;">Восстановление пароля</h2>
        <p>Вы запросили сброс пароля на сайте <strong>«Текст по-человечески»</strong>.</p>
        <p style="margin: 20px 0;">
          <a href="${params.resetUrl}" style="display: inline-block; padding: 12px 24px; background: #2547D0; color: #FFFFFF; text-decoration: none; border-radius: 8px; font-weight: 600;">
            Задать новый пароль
          </a>
        </p>
        <p style="font-size: 14px; color: #5B6169;">Ссылка действует 1 час. Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.</p>
      </div>
    `,
  });
}
