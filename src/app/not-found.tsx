import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-surface rounded-lg border border-border p-8 text-center space-y-4">
        <FileQuestion className="h-12 w-12 text-tertiary mx-auto" aria-hidden="true" />
        <h1 className="font-display font-bold text-2xl text-primary">Страница не найдена</h1>
        <p className="text-base text-secondary">
          Возможно, ссылка устарела или документ был удалён из вашей истории.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-md bg-accent text-inverse font-display font-semibold text-base hover:bg-accent-hover transition-colors"
          >
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
