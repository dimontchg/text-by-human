'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, Sparkles, User, Wifi, WifiOff } from 'lucide-react';
import { DailyLimitChip } from '@/components/daily-limit-banner/daily-limit-chip';
import { useOffline } from '@/hooks/use-offline';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  usedToday: number;
  dailyLimit: number;
  userName?: string | null;
}

const NAV_ITEMS = [
  { href: '/', label: 'Главная', Icon: Sparkles },
  { href: '/history', label: 'История', Icon: Clock },
  { href: '/profile', label: 'Профиль', Icon: User },
];

export function AppShell({ children, usedToday, dailyLimit, userName }: AppShellProps) {
  const pathname = usePathname();
  const { isOnline } = useOffline();

  const initial = (userName?.trim()?.[0] || 'С').toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <a href="#main-content" className="skip-link">
        Перейти к основному содержимому
      </a>

      {/* Липкая шапка */}
      <header className="sticky top-0 z-[100] h-[56px] md:h-[64px] bg-canvas border-b border-border px-4 md:px-6 lg:px-8">
        <div className="max-w-[1120px] mx-auto h-full flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-display font-semibold text-[17px] text-primary whitespace-nowrap hover:text-accent transition-colors"
          >
            Текст по-человечески
          </Link>

          {/* Десктопная навигация */}
          <nav aria-label="Основная навигация" className="hidden md:flex items-center gap-2">
            {NAV_ITEMS.map(({ href, label, Icon }) => {
              const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'h-[44px] px-4 rounded-md inline-flex items-center gap-2 font-display font-medium text-[15px] transition-colors',
                    active
                      ? 'bg-accent-tint text-accent font-semibold'
                      : 'text-secondary hover:bg-sunken hover:text-primary'
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <span
              title={isOnline ? 'Подключено к сети' : 'Нет подключения'}
              aria-label={isOnline ? 'Онлайн' : 'Оффлайн'}
              className="hidden sm:inline-flex items-center text-secondary"
            >
              {isOnline ? (
                <Wifi className="h-4 w-4 text-success-text" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4 w-4 text-warning-text" aria-hidden="true" />
              )}
            </span>

            <DailyLimitChip used={usedToday} limit={dailyLimit} />

            <Link
              href="/profile"
              aria-label="Профиль пользователя"
              className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full bg-accent-tint text-accent font-display font-semibold text-sm hover:bg-accent-tint-strong transition-colors"
            >
              {initial}
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10 pb-[96px] md:pb-16"
      >
        {children}
      </main>

      {/* Мобильная нижняя навигация */}
      <nav
        aria-label="Мобильная навигация"
        className="md:hidden fixed bottom-0 inset-x-0 z-[100] bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-[64px]">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors',
                  active ? 'text-accent' : 'text-secondary'
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
