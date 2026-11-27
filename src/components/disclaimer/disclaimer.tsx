import React from 'react';
import { Info } from 'lucide-react';

export function Disclaimer() {
  return (
    <aside
      aria-label="Важное предупреждение"
      className="flex items-start gap-3 bg-sunken rounded-md px-4 py-3 text-sm text-secondary"
    >
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
      <p className="max-w-[72ch] leading-[1.5]">
        Это ИИ-пересказ, не юридическая/медицинская консультация. Проверяйте важные данные по
        оригиналу.
      </p>
    </aside>
  );
}
