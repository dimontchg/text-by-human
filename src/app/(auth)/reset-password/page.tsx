'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CircleCheck, CircleX, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError('Ссылка восстановления повреждена или отсутствует токен');
      return;
    }

    if (password.length < 8) {
      setError('Пароль должен содержать минимум 8 символов');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Не удалось обновить пароль');
        return;
      }

      setSuccess(data.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[400px] bg-surface rounded-lg border border-border p-6 md:p-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display font-bold text-2xl text-primary">Новый пароль</h1>
        <p className="text-sm text-secondary">Придумайте новый пароль длиной не менее 8 символов</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-bg p-3 flex items-start gap-2 text-sm text-danger-text font-medium"
        >
          <CircleX className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 flex items-start gap-2 text-sm text-success-text font-medium"
        >
          <CircleCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="new-password" className="block text-sm font-medium text-primary">
              Новый пароль
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 8 символов"
                className="w-full h-[48px] pl-4 pr-12 rounded-md border border-border-strong bg-surface text-md text-primary placeholder:text-secondary focus:border-2 focus:border-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-pressed={showPassword}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 w-[44px] h-[44px] inline-flex items-center justify-center text-secondary hover:text-primary rounded-md"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" loading={submitting} className="w-full">
            Сохранить пароль
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-secondary">
        <Link
          href="/login"
          className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
        >
          Перейти ко входу
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Suspense fallback={<div className="skeleton w-full max-w-[400px] h-72 rounded-lg" />}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
