'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerSolid' | 'icon';
  loading?: boolean;
  fullWidthOnMobile?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      loading = false,
      disabled,
      fullWidthOnMobile = false,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const baseClasses =
      'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 focus-visible:outline-none disabled:cursor-not-allowed select-none';

    const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'h-[56px] px-6 rounded-md font-display font-semibold text-base bg-accent text-inverse hover:bg-accent-hover active:bg-accent-active disabled:bg-[#B9C2DE] disabled:text-white',
      secondary:
        'h-[48px] px-5 rounded-md font-body font-medium text-[16px] bg-surface text-primary border border-border-strong hover:bg-sunken hover:border-secondary active:bg-[#E8E2DA] disabled:bg-sunken disabled:text-tertiary disabled:border-border',
      ghost:
        'min-h-[44px] px-3 rounded-sm font-body font-medium text-[15px] bg-transparent text-secondary hover:bg-sunken hover:text-primary disabled:text-tertiary',
      danger:
        'h-[48px] px-5 rounded-md font-body font-semibold text-[16px] bg-surface text-danger-text border border-danger-border hover:bg-danger-bg hover:border-danger-text disabled:opacity-60',
      dangerSolid:
        'h-[56px] px-6 rounded-md font-display font-semibold text-base bg-danger-text text-white hover:bg-[#a31d22] disabled:opacity-60',
      icon: 'w-[44px] h-[44px] p-0 rounded-full text-secondary hover:bg-sunken hover:text-primary disabled:text-tertiary',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          baseClasses,
          variantClasses[variant],
          fullWidthOnMobile && 'w-full md:w-auto md:min-w-[200px]',
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span className="sr-only">Загрузка…</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);
Button.displayName = 'Button';
