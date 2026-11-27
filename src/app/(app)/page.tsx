'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { BookOpen, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/navigation/app-shell';
import { TextInput } from '@/components/text-input/text-input';
import { FileUpload } from '@/components/file-upload/file-upload';
import { UrlInput } from '@/components/url-input/url-input';
import { SimplificationLevelSelector } from '@/components/simplification-level/simplification-level';
import { ProgressBar } from '@/components/progress-bar/progress-bar';
import { Disclaimer } from '@/components/disclaimer/disclaimer';
import { DailyLimitBanner } from '@/components/daily-limit-banner/daily-limit-banner';
import { OfflineBanner } from '@/components/offline-banner/offline-banner';
import { ContentWarning } from '@/components/content-warning/content-warning';
import { ErrorState } from '@/components/error-state/error-state';
import { Button } from '@/components/ui/button';
import { Toast } from '@/components/ui/toast';
import { useDocumentStore } from '@/stores/document-store';
import { useDailyLimit } from '@/hooks/use-daily-limit';
import { useAiProcess } from '@/hooks/use-ai-process';
import { useOffline, cacheDocumentOffline } from '@/hooks/use-offline';
import { MAX_TEXT_LENGTH } from '@/lib/validation';

export default function HomePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { isOnline, justReconnected } = useOffline();
  const { status: limitStatus, refresh: refreshLimit } = useDailyLimit();

  const { text, sourceType, sourceFileUrl, sourceUrl, title, level, setText, setSource, setLevel, setCurrentResult, resetDraft } =
    useDocumentStore();

  const { stage, stageLabel, progress, isProcessing, errorMessage, run, cancel, resetStatus } =
    useAiProcess();

  const isLimitReached = limitStatus.used >= limitStatus.limit;
  const isOverTextLimit = sourceType === 'text' && text.length > MAX_TEXT_LENGTH;
  const canSubmit =
    isOnline &&
    !isProcessing &&
    !isLimitReached &&
    !isOverTextLimit &&
    text.trim().length >= 10;

  const handleSimplify = useCallback(async () => {
    if (!canSubmit) return;

    const doc = await run({
      text,
      level,
      sourceType,
      sourceFileUrl,
      sourceUrl,
      title,
    });

    if (doc) {
      setCurrentResult(doc);
      await cacheDocumentOffline(doc);
      await refreshLimit();
      router.push(`/result/${doc.id}`);
    } else {
      await refreshLimit();
    }
  }, [
    canSubmit,
    run,
    text,
    level,
    sourceType,
    sourceFileUrl,
    sourceUrl,
    title,
    setCurrentResult,
    refreshLimit,
    router,
  ]);

  const limitPercent = Math.min(100, Math.round((limitStatus.used / limitStatus.limit) * 100));

  return (
    <AppShell
      usedToday={limitStatus.used}
      dailyLimit={limitStatus.limit}
      userName={session?.user?.name}
    >
      <ProgressBar
        visible={isProcessing}
        progress={progress}
        stageLabel={stageLabel}
        onCancel={cancel}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Левая колонка: форма ввода (7/12 на lg+) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display font-bold text-2xl md:text-3xl lg:text-4xl text-primary">
              Сделаем текст понятным
            </h1>
            <p className="text-base text-secondary max-w-[60ch]">
              Вставьте абзац, загрузите файл или пришлите ссылку на статью.
            </p>
          </div>

          <OfflineBanner isOnline={isOnline} />
          <DailyLimitBanner used={limitStatus.used} limit={limitStatus.limit} />

          {stage === 'blocked' && errorMessage && (
            <ContentWarning
              message={errorMessage}
              onReset={() => {
                resetStatus();
                resetDraft();
              }}
            />
          )}

          {stage === 'error' && errorMessage && (
            <ErrorState
              message={errorMessage}
              onRetry={handleSimplify}
              onReset={() => {
                resetStatus();
                resetDraft();
              }}
            />
          )}

          <div className="space-y-6" aria-busy={isProcessing}>
            <TextInput
              value={text}
              onChange={(val) => {
                setText(val);
                if (sourceType !== 'text' && val.trim().length === 0) {
                  setSource({ sourceType: 'text' });
                }
              }}
              disabled={isProcessing}
            />

            <div className="relative flex items-center justify-center">
              <span className="border-t border-border w-full" />
              <span className="bg-canvas px-4 text-[13px] text-secondary">или</span>
              <span className="border-t border-border w-full" />
            </div>

            <FileUpload
              disabled={isProcessing || isLimitReached}
              onExtracted={(data) => {
                setText(data.text);
                setSource({
                  sourceType: data.sourceType,
                  sourceFileUrl: data.sourceFileUrl,
                  title: data.fileName,
                });
              }}
            />

            <UrlInput
              disabled={isProcessing || isLimitReached || !isOnline}
              onExtracted={(data) => {
                setText(data.text);
                setSource({
                  sourceType: 'url',
                  sourceUrl: data.url,
                  title: data.title,
                });
              }}
            />

            <SimplificationLevelSelector
              value={level}
              onChange={setLevel}
              disabled={isProcessing}
            />

            <div className="space-y-2 pt-2">
              <Button
                variant="primary"
                disabled={!canSubmit}
                loading={isProcessing}
                onClick={handleSimplify}
                className="w-full"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                {isLimitReached ? 'Лимит исчерпан' : 'Упростить'}
              </Button>
              {!text.trim() && !isLimitReached && (
                <p className="text-sm text-secondary text-center">
                  Вставьте текст или загрузите файл, чтобы начать
                </p>
              )}
            </div>

            <Disclaimer />
          </div>
        </div>

        {/* Правая колонка: подсказки и счётчик (5/12 на lg+, скрыта ниже lg) */}
        <aside className="hidden lg:block lg:col-span-5 sticky top-[88px] space-y-6">
          <div className="rounded-lg border border-border bg-surface p-6 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-xl bg-accent-tint text-accent flex items-center justify-center">
              <BookOpen className="h-8 w-8" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-lg text-primary">
                Спокойное чтение без потери фактов
              </h2>
              <p className="text-sm text-secondary leading-[1.6]">
                Числа, даты, имена, формулы и ссылки на законы остаются без изменений.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6 space-y-3">
            <h2 className="font-display font-semibold text-lg text-primary">Как это работает</h2>
            <ol className="space-y-2 text-[15px] text-secondary">
              <li>1. Вставляете текст, файл или ссылку</li>
              <li>2. Выбираете нужную глубину упрощения</li>
              <li>3. Получаете пересказ, глоссарий и сверку фактов</li>
            </ol>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary">
                Сегодня {limitStatus.used} из {limitStatus.limit}
              </span>
              <span className="tabular-nums text-secondary">{limitPercent}%</span>
            </div>
            <div className="w-full h-2 bg-sunken rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-[width] duration-300"
                style={{ width: `${limitPercent}%` }}
              />
            </div>
          </div>
        </aside>
      </div>

      <Toast message={justReconnected ? 'Подключение восстановлено' : null} />
    </AppShell>
  );
}
