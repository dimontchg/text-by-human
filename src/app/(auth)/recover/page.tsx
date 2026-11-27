'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, CircleX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { recoverSchema } from '@/lib/validation';
import type { z } from 'zod';

type RecoverFormValues = z.infer<typeof recoverSchema>;

export default function RecoverPage() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RecoverFormValues>({
    resolver: zodResolver(recoverSchema),
  });

  const onSubmit = async (values: RecoverFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    const res = await fetch('/api/auth/recover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setServerError(data.error || 'Не удалось отправить запрос');
      return;
    }

    setSuccessMessage(data.message);
  };

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-surface rounded-lg border border-border p-6 md:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display font-bold text-2xl text-primary">Восстановление пароля</h1>
          <p className="text-sm text-secondary">
            Укажите email, привязанный к аккаунту, и мы отправим инструкцию
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-danger-border bg-danger-bg p-3 flex items-start gap-2 text-sm text-danger-text font-medium"
          >
            <CircleX className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="rounded-md border border-success-border bg-success-bg p-3 flex items-start gap-2 text-sm text-success-text font-medium"
          >
            <CircleCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <label htmlFor="recover-email" className="block text-sm font-medium text-primary">
              Email
            </label>
            <input
              id="recover-email"
              type="email"
              autoComplete="email"
              placeholder="student@example.com"
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
              className="w-full h-[48px] px-4 rounded-md border border-border-strong bg-surface text-md text-primary placeholder:text-secondary focus:border-2 focus:border-accent"
            />
            {errors.email && (
              <p role="alert" className="text-sm font-medium text-danger-text">
                {errors.email.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
            Отправить инструкцию
          </Button>
        </form>

        <p className="text-center text-sm text-secondary">
          <Link
            href="/login"
            className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
          >
            Вернуться ко входу
          </Link>
        </p>
      </div>
    </main>
  );
}
