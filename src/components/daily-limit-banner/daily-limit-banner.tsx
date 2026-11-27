'use client';

import React, { useState } from 'react';
import { Clock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface DailyLimitBannerProps {
  used: number;
  limit: number;
}

export function DailyLimitBanner({ used, limit }: DailyLimitBannerProps) {
  const [modalOpen, setModalOpen] = useState(false);

  if (used < limit) return null;

  return (
    <>
      <div
        role="alert"
        className="rounded-lg border border-warning-border bg-warning-bg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-warning-text shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display font-semibold text-[16px] text-warning-text">
              Лимит на сегодня исчерпан
            </h2>
            <p className="text-[15px] text-primary mt-1">
              Вы использовали {limit} документов сегодня. Упростите ещё раз завтра или оплатите
              безлимит.
            </p>
          </div>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)} className="shrink-0">
          Оформить безлимит
        </Button>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Безлимитный тариф">
        <div className="space-y-4 text-secondary text-base">
          <p>
            Бесплатная версия включает до 10 документов в день — лимит обновляется в полночь по
            времени сервера.
          </p>
          <div className="rounded-lg border border-border bg-sunken p-4 space-y-2 text-primary">
            <div className="font-display font-semibold text-lg">Студенческий безлимит</div>
            <ul className="space-y-1.5 text-sm text-secondary">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-text" aria-hidden="true" />
                Неограниченное количество документов в день
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-text" aria-hidden="true" />
                Приоритетная обработка PDF до 20 страниц
              </li>
            </ul>
          </div>
          {/* TODO: подключить реальную платёжную систему (ЮKassa / Stripe) */}
          <p className="text-sm text-secondary">
            Онлайн-оплата пока в разработке. Вы можете продолжить пользоваться бесплатным лимитом
            завтра после 00:00.
          </p>
          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Понятно
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
