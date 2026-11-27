'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleX, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registerSchema } from '@/lib/validation';
import type { z } from 'zod';

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setServerError(data.error || 'Не удалось зарегистрироваться');
      return;
    }

    const signInRes = await signIn('credentials', {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (signInRes?.error) {
      router.push('/login');
      return;
    }

    router.push('/');
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-surface rounded-lg border border-border p-6 md:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display font-bold text-2xl text-primary">Регистрация</h1>
          <p className="text-sm text-secondary">
            Создайте аккаунт — бесплатно 10 документов каждый день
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <label htmlFor="reg-name" className="block text-sm font-medium text-primary">
              Имя (необязательно)
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              placeholder="Алексей"
              {...register('name')}
              className="w-full h-[48px] px-4 rounded-md border border-border-strong bg-surface text-md text-primary placeholder:text-secondary focus:border-2 focus:border-accent"
            />
            {errors.name && (
              <p role="alert" className="text-sm font-medium text-danger-text">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="reg-email" className="block text-sm font-medium text-primary">
              Email
            </label>
            <input
              id="reg-email"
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

          <div className="space-y-2">
            <label htmlFor="reg-password" className="block text-sm font-medium text-primary">
              Пароль
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Минимум 8 символов"
                {...register('password')}
                aria-invalid={Boolean(errors.password)}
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
            {errors.password && (
              <p role="alert" className="text-sm font-medium text-danger-text">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
            Зарегистрироваться
          </Button>
        </form>

        <p className="text-center text-sm text-secondary">
          Уже есть аккаунт?{' '}
          <Link
            href="/login"
            className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
          >
            Войти
          </Link>
        </p>
      </div>
    </main>
  );
}
