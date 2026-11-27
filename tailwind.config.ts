import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        sunken: 'var(--bg-sunken)',
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        tertiary: 'var(--text-tertiary)',
        inverse: 'var(--text-inverse)',
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          active: 'var(--accent-active)',
          tint: 'var(--accent-tint)',
          'tint-strong': 'var(--accent-tint-strong)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        success: {
          text: 'var(--success-text)',
          bg: 'var(--success-bg)',
          border: 'var(--success-border)',
        },
        danger: {
          text: 'var(--danger-text)',
          bg: 'var(--danger-bg)',
          border: 'var(--danger-border)',
        },
        warning: {
          text: 'var(--warning-text)',
          bg: 'var(--warning-bg)',
          border: 'var(--warning-border)',
        },
        info: {
          text: 'var(--info-text)',
          bg: 'var(--info-bg)',
          border: 'var(--info-border)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      spacing: {
        'space-1': 'var(--space-1)',
        'space-2': 'var(--space-2)',
        'space-3': 'var(--space-3)',
        'space-4': 'var(--space-4)',
        'space-5': 'var(--space-5)',
        'space-6': 'var(--space-6)',
        'space-7': 'var(--space-7)',
        'space-8': 'var(--space-8)',
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem', fontWeight: '500' }],
        sm: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        base: ['1.0625rem', { lineHeight: '1.6875rem', fontWeight: '400' }],
        md: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '400' }],
        lg: ['1.25rem', { lineHeight: '1.875rem', fontWeight: '600' }],
        xl: ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        '2xl': ['1.875rem', { lineHeight: '2.375rem', fontWeight: '700' }],
        '3xl': ['2.25rem', { lineHeight: '2.75rem', fontWeight: '700' }],
        '4xl': ['2.5rem', { lineHeight: '3rem', fontWeight: '700' }],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        none: 'var(--shadow-none)',
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
      minHeight: {
        tap: 'var(--tap-min)',
      },
      screens: {
        sm: '320px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
