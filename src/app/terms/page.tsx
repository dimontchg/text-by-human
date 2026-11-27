import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Условия использования — Текст по-человечески',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-canvas py-10 px-4 md:px-6">
      <div className="max-w-[720px] mx-auto bg-surface rounded-lg border border-border p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <Link
            href="/login"
            className="text-sm text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            ← Вернуться ко входу
          </Link>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-primary">
            Условия использования
          </h1>
          <p className="text-sm text-secondary">
            Сервис «Текст по-человечески» (text-by-human.vercel.app)
          </p>
        </div>

        <section className="space-y-3 text-base text-primary leading-[1.7]">
          <h2 className="font-display font-semibold text-xl">1. Назначение сервиса</h2>
          <p className="text-secondary">
            Приложение предназначено для упрощения сложных учебных, научных и юридических текстов
            с помощью искусственного интеллекта.
          </p>

          <h2 className="font-display font-semibold text-xl pt-2">2. Отказ от ответственности</h2>
          <p className="text-secondary">
            Результат обработки является ИИ-пересказом и не заменяет юридическую, медицинскую или
            иную профессиональную консультацию. Проверяйте важные факты, цифры и формулировки по
            оригиналу документа.
          </p>

          <h2 className="font-display font-semibold text-xl pt-2">3. Допустимое использование</h2>
          <p className="text-secondary">
            Запрещается использовать сервис для обработки противоправного или вредоносного
            контента. На бесплатном тарифе действует лимит — до 10 документов в день.
          </p>
        </section>
      </div>
    </main>
  );
}
