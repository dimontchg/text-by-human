import type { Metadata } from 'next';
import { Golos_Text, Inter } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const golosText = Golos_Text({
  subsets: ['cyrillic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-golos',
  display: 'swap',
});

const inter = Inter({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Текст по-человечески — сложные тексты простым языком',
  description:
    'Веб-приложение, которое делает научные статьи, учебники и юридические документы понятными для студентов, сохраняя все факты, цифры и смыслы.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${golosText.variable} ${inter.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
