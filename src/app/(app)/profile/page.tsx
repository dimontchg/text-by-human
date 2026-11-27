'use client';

import React, { useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { Accessibility, LogOut, Trash2, User } from 'lucide-react';
import { AppShell } from '@/components/navigation/app-shell';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Toast } from '@/components/ui/toast';
import { useDailyLimit } from '@/hooks/use-daily-limit';
import { useSettingsStore } from '@/stores/settings-store';

const FONT_SCALES = [
  { value: 1.0, label: '×1.0' },
  { value: 1.25, label: '×1.25' },
  { value: 1.5, label: '×1.5' },
  { value: 1.75, label: '×1.75' },
  { value: 2.0, label: '×2.0' },
];

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const { status: limitStatus } = useDailyLimit();
  const { fontSize, dyslexiaMode, setFontSize, setDyslexiaMode } = useSettingsStore();

  const [savingSettings, setSavingSettings] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const persistSettings = async (nextFontSize: number, nextDyslexia: boolean) => {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fontSize: nextFontSize,
          dyslexiaMode: nextDyslexia,
        }),
      });
      if (res.ok) {
        await updateSession({ fontSize: nextFontSize, dyslexiaMode: nextDyslexia });
        showToast('Настройки сохранены');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleFontScale = (scale: number) => {
    setFontSize(scale);
    persistSettings(scale, dyslexiaMode);
  };

  const handleDyslexiaToggle = () => {
    const next = !dyslexiaMode;
    setDyslexiaMode(next);
    persistSettings(fontSize, next);
  };

  const handleDeleteAccount = async () => {
    if (confirmWord !== 'УДАЛИТЬ') {
      setDeleteError('Введите слово УДАЛИТЬ заглавными буквами');
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: confirmWord }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(data.error || 'Не удалось удалить аккаунт');
        return;
      }
      await signOut({ callbackUrl: '/login' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      usedToday={limitStatus.used}
      dailyLimit={limitStatus.limit}
      userName={session?.user?.name}
    >
      <div className="max-w-[720px] space-y-8">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-primary">
          Профиль и настройки
        </h1>

        {/* Информация о пользователе */}
        <section
          aria-labelledby="profile-info-heading"
          className="rounded-lg border border-border bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-secondary" aria-hidden="true" />
            <h2 id="profile-info-heading" className="font-display font-semibold text-xl text-primary">
              Аккаунт
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
            <div>
              <div className="text-sm text-secondary">Имя</div>
              <div className="font-medium text-primary">
                {session?.user?.name || 'Не указано'}
              </div>
            </div>
            <div>
              <div className="text-sm text-secondary">Email</div>
              <div className="font-medium text-primary">{session?.user?.email}</div>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="ghost" onClick={() => signOut({ callbackUrl: '/login' })}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Выйти из аккаунта
            </Button>
          </div>
        </section>

        {/* Подписка и лимиты */}
        <section
          aria-labelledby="subscription-heading"
          className="rounded-lg border border-border bg-surface p-6 space-y-3"
        >
          <h2 id="subscription-heading" className="font-display font-semibold text-xl text-primary">
            Подписка и лимиты
          </h2>
          <p className="text-base text-secondary">
            Тариф: <strong className="text-primary">Бесплатный</strong> — до {limitStatus.limit}{' '}
            документов в день. Сегодня использовано:{' '}
            <strong className="text-primary">{limitStatus.used}</strong>.
          </p>
          {/* TODO: добавить подключение платного тарифа после интеграции оплаты */}
        </section>

        {/* Настройки доступности */}
        <section
          aria-labelledby="accessibility-heading"
          className="rounded-lg border border-border bg-surface p-6 space-y-6"
        >
          <div className="flex items-center gap-3">
            <Accessibility className="h-5 w-5 text-secondary" aria-hidden="true" />
            <h2
              id="accessibility-heading"
              className="font-display font-semibold text-xl text-primary"
            >
              Доступность и чтение
            </h2>
          </div>

          <div className="space-y-3">
            <span className="block font-medium text-sm text-primary">
              Размер шрифта (сейчас ×{fontSize.toFixed(2).replace(/\.00$/, '.0')})
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Выбор размера шрифта">
              {FONT_SCALES.map((item) => {
                const active = Math.abs(fontSize - item.value) < 0.05;
                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={savingSettings}
                    aria-pressed={active}
                    onClick={() => handleFontScale(item.value)}
                    className={`min-h-[44px] px-4 rounded-md font-display font-semibold text-sm border transition-colors ${
                      active
                        ? 'bg-accent-tint text-accent border-2 border-accent'
                        : 'bg-surface text-primary border-border-strong hover:bg-sunken'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-border">
            <div>
              <div className="font-medium text-base text-primary">Режим для дислексии</div>
              <p className="text-sm text-secondary">
                Шрифт OpenDyslexic, увеличенный межстрочный интервал и тёплый фон для чтения
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={dyslexiaMode}
              aria-label="Включить режим для дислексии"
              disabled={savingSettings}
              onClick={handleDyslexiaToggle}
              className={`relative inline-flex h-[32px] w-[56px] shrink-0 items-center rounded-full transition-colors ${
                dyslexiaMode ? 'bg-accent' : 'bg-border-strong'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                  dyslexiaMode ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Удаление аккаунта */}
        <section
          aria-labelledby="danger-zone-heading"
          className="rounded-lg border border-danger-border bg-surface p-6 space-y-4"
        >
          <h2 id="danger-zone-heading" className="font-display font-semibold text-xl text-danger-text">
            Удаление аккаунта
          </h2>
          <p className="text-base text-secondary">
            Ваш профиль, все загруженные документы и история пересказов будут удалены без
            возможности восстановления.
          </p>
          <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Удалить аккаунт и все данные
          </Button>
        </section>
      </div>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Удалить аккаунт навсегда?"
      >
        <div className="space-y-4">
          <p className="text-base text-secondary">
            Это действие нельзя отменить. Чтобы подтвердить, введите слово{' '}
            <strong className="text-primary">УДАЛИТЬ</strong>:
          </p>
          <input
            type="text"
            value={confirmWord}
            onChange={(e) => {
              setConfirmWord(e.target.value);
              setDeleteError(null);
            }}
            placeholder="УДАЛИТЬ"
            aria-label="Введите слово УДАЛИТЬ для подтверждения"
            className="w-full h-[48px] px-4 rounded-md border border-border-strong bg-surface text-md text-primary"
          />
          {deleteError && (
            <p role="alert" className="text-sm font-medium text-danger-text">
              {deleteError}
            </p>
          )}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
            >
              Отмена
            </Button>
            <Button
              variant="dangerSolid"
              onClick={handleDeleteAccount}
              loading={deleting}
            >
              Удалить аккаунт
            </Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}
