import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Политика конфиденциальности — Текст по-человечески',
};

export default function PrivacyPage() {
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
            Политика конфиденциальности
          </h1>
          <p className="text-sm text-secondary">
            Сервис «Текст по-человечески» (text-by-human.vercel.app)
          </p>
        </div>

        <section className="space-y-3 text-base text-primary leading-[1.7]">
          <h2 className="font-display font-semibold text-xl">1. Какие данные мы собираем</h2>
          <p className="text-secondary">
            При регистрации или входе через Google мы получаем только ваш адрес электронной почты
            и имя для создания учётной записи и сохранения истории ваших документов.
          </p>

          <h2 className="font-display font-semibold text-xl pt-2">2. Как используются данные</h2>
          <p className="text-secondary">
            Загруженные тексты, файлы и ссылки передаются на сервер исключительно для упрощения
            текста, формирования глоссария и проверки сохранности фактов. Мы не передаём ваши
            персональные данные третьим лицам в рекламных целях.
          </p>

          <h2 className="font-display font-semibold text-xl pt-2">3. Удаление данных</h2>
          <p className="text-secondary">
            Вы можете в любой момент удалить отдельные документы в разделе «История» или полностью
            удалить свой аккаунт и все связанные данные в разделе «Профиль».
          </p>
        </section>
      </div>
    </main>
  );
}
