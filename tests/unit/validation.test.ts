import {
  deleteAccountSchema,
  MAX_TEXT_LENGTH,
  parseUrlSchema,
  registerSchema,
  textInputSchema,
} from '@/lib/validation';

describe('Zod validation schemas', () => {
  it('accepts valid registration data', () => {
    const res = registerSchema.safeParse({
      email: 'student@vuz.ru',
      password: 'Password123',
      name: 'Иван',
    });
    expect(res.success).toBe(true);
  });

  it('rejects short password in Russian', () => {
    const res = registerSchema.safeParse({
      email: 'student@vuz.ru',
      password: '123',
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].message).toContain('минимум 8 символов');
    }
  });

  it('accepts up to 50,000 characters and rejects exceeding 50,000', () => {
    const okText = 'а'.repeat(MAX_TEXT_LENGTH);
    expect(textInputSchema.safeParse({ text: okText }).success).toBe(true);
    const longText = 'а'.repeat(MAX_TEXT_LENGTH + 5);
    expect(textInputSchema.safeParse({ text: longText }).success).toBe(false);
  });

  it('validates HTTP/HTTPS article URLs', () => {
    expect(parseUrlSchema.safeParse({ url: 'https://habr.com/ru/articles/1/' }).success).toBe(true);
    expect(parseUrlSchema.safeParse({ url: 'ftp://example.com/file' }).success).toBe(false);
  });

  it('requires exact word УДАЛИТЬ for account deletion', () => {
    expect(deleteAccountSchema.safeParse({ confirmation: 'УДАЛИТЬ' }).success).toBe(true);
    expect(deleteAccountSchema.safeParse({ confirmation: 'удалить' }).success).toBe(false);
  });
});
