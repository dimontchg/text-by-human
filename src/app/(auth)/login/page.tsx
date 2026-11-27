'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, CircleX, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loginSchema } from '@/lib/validation';
import type { z } from 'zod';

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const res = await signIn('credentials', {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (res?.error) {
      setServerError(res.error || 'Неверный email или пароль');
      return;
    }

    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-2">
      {/* Левая колонка: спокойная учебная иллюстрация на lg+ */}
      <div className="hidden lg:flex flex-col justify-center items-center bg-sunken border-r border-border p-12">
        <div className="max-w-md space-y-6 text-center">
          <div className="w-20 h-20 rounded-xl bg-accent-tint text-accent flex items-center justify-center mx-auto">
            <BookOpen className="h-10 w-10" aria-hidden="true" />
          </div>
          <h2 className="font-display font-bold text-3xl text-primary">
            Текст по-человечески
          </h2>
          <p className="text-base text-secondary leading-[1.7]">
            Превращайте сложные научные статьи, учебники и договоры в понятный пересказ — с
            глоссарием терминов и проверкой каждого факта.
          </p>
        </div>
      </div>

      {/* Правая колонка: форма входа */}
      <main className="flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-[400px] bg-surface rounded-lg border border-border p-6 md:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display font-bold text-2xl text-primary">Вход в аккаунт</h1>
            <p className="text-sm text-secondary">
              Войдите, чтобы упрощать тексты и сохранять историю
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
              <label htmlFor="login-email" className="block text-sm font-medium text-primary">
                Email
              </label>
              <input
                id="login-email"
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
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium text-primary">
                  Пароль
                </label>
                <Link
                  href="/recover"
                  className="text-sm text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Забыли пароль?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  aria-invalid={Boolean(errors.password)}
                  className="w-full h-[48px] pl-4 pr-12 rounded-md border border-border-strong bg-surface text-md text-primary focus:border-2 focus:border-accent"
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
              Войти
            </Button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="border-t border-border w-full" />
            <span className="bg-surface px-3 text-xs text-secondary uppercase">или</span>
            <span className="border-t border-border w-full" />
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => signIn('google', { callbackUrl: '/' })}
          >
            Войти через Google
          </Button>

          <p className="text-center text-sm text-secondary">
            Нет аккаунта?{' '}
            <Link
              href="/register"
              className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
            >
              Регистрация
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
