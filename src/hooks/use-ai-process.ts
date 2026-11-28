'use client';

import { useCallback, useRef, useState } from 'react';
import { splitTextIntoChunks } from '@/lib/chunking';
import type {
  ContentFilterResult,
  DocumentRecord,
  FactCheckItem,
  GlossaryItem,
  SimplificationLevel,
  SourceType,
  StructureItem,
} from '@/types';

export type ProcessStage =
  | 'idle'
  | 'filtering'
  | 'simplifying'
  | 'glossary'
  | 'facts'
  | 'saving'
  | 'done'
  | 'error'
  | 'blocked'
  | 'limit_exceeded';

export const STAGE_LABELS: Record<ProcessStage, string> = {
  idle: '',
  filtering: 'Проверяем контент',
  simplifying: 'Упрощаем текст',
  glossary: 'Собираем глоссарий',
  facts: 'Сверяем факты',
  saving: 'Сохраняем результат',
  done: 'Готово',
  error: 'Ошибка обработки',
  blocked: 'Контент заблокирован',
  limit_exceeded: 'Дневной лимит исчерпан',
};

export function useAiProcess() {
  const [stage, setStage] = useState<ProcessStage>('idle');
  const [customStageLabel, setCustomStageLabel] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const isRunningRef = useRef(false);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    isRunningRef.current = false;
    setStage('idle');
    setCustomStageLabel(null);
    setProgress(0);
    setErrorMessage(null);
  }, []);

  const run = useCallback(
    async (params: {
      text: string;
      level: SimplificationLevel;
      sourceType: SourceType;
      sourceFileUrl?: string | null;
      sourceUrl?: string | null;
      title?: string;
    }): Promise<DocumentRecord | null> => {
      // Защита от случайного двойного клика
      if (isRunningRef.current) return null;
      isRunningRef.current = true;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setErrorMessage(null);
      setCustomStageLabel(null);

      try {
        // Шаг 1: Фильтр контента
        setStage('filtering');
        setProgress(10);
        const filterRes = await fetch('/api/content-filter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: params.text }),
          signal: controller.signal,
        });
        if (!filterRes.ok) {
          const err = await filterRes.json().catch(() => ({}));
          throw new Error(err.error || 'Не удалось проверить контент');
        }
        const filterData = (await filterRes.json()) as ContentFilterResult;
        if (filterData.blocked) {
          setStage('blocked');
          setProgress(0);
          setErrorMessage('Контент не может быть обработан: обнаружен запрещённый материал');
          return null;
        }

        // Шаг 2: Упрощение текста по частям (чтобы не упираться в таймауты serverless при 50 000 знаках)
        setStage('simplifying');
        const chunks = splitTextIntoChunks(params.text);
        const simplifiedParts: string[] = [];
        const allStructures: StructureItem[] = [];

        for (let i = 0; i < chunks.length; i++) {
          if (chunks.length > 1) {
            setCustomStageLabel(`Упрощаем текст (часть ${i + 1} из ${chunks.length})`);
          }
          setProgress(18 + Math.round(((i + 0.5) / chunks.length) * 46));

          const simplifyRes = await fetch('/api/simplify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: chunks[i],
              level: params.level,
              skipLimit: i > 0,
            }),
            signal: controller.signal,
          });
          const simplifyData = await simplifyRes.json().catch(() => ({}));
          if (simplifyRes.status === 429 || simplifyData.code === 'DAILY_LIMIT_EXCEEDED') {
            setStage('limit_exceeded');
            setProgress(0);
            setErrorMessage(
              simplifyData.error ||
                'Вы использовали 10 документов сегодня. Упростите ещё раз завтра или оплатите безлимит'
            );
            return null;
          }
          if (!simplifyRes.ok) {
            throw new Error(simplifyData.error || 'Не удалось упростить текст');
          }

          simplifiedParts.push(simplifyData.simplifiedText as string);
          if (Array.isArray(simplifyData.structure)) {
            allStructures.push(...(simplifyData.structure as StructureItem[]));
          }
        }

        setCustomStageLabel(null);
        const simplifiedText = simplifiedParts.join('\n');

        // Шаг 3: Извлечение терминов для глоссария
        setStage('glossary');
        setProgress(72);
        const termsRes = await fetch('/api/extract-terms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: params.text }),
          signal: controller.signal,
        });
        if (!termsRes.ok) {
          const err = await termsRes.json().catch(() => ({}));
          throw new Error(err.error || 'Не удалось извлечь термины');
        }
        const termsData = await termsRes.json();
        const glossary = (termsData.glossary || []) as GlossaryItem[];

        // Шаг 4: Контроль сохранности фактов
        setStage('facts');
        setProgress(88);
        const factsRes = await fetch('/api/check-facts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originalText: params.text,
            simplifiedText,
          }),
          signal: controller.signal,
        });
        if (!factsRes.ok) {
          const err = await factsRes.json().catch(() => ({}));
          throw new Error(err.error || 'Не удалось проверить сохранность фактов');
        }
        const factsData = await factsRes.json();
        const factChecks = (factsData.factChecks || []) as FactCheckItem[];

        // Шаг 5: Сохранение документа на сервере
        setStage('saving');
        setProgress(96);
        const saveRes = await fetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: params.title || undefined,
            originalText: params.text,
            sourceType: params.sourceType,
            sourceFileUrl: params.sourceFileUrl ?? null,
            sourceUrl: params.sourceUrl ?? null,
            simplifiedText,
            glossary,
            factChecks,
            structure: allStructures,
            simplificationLevel: params.level,
          }),
          signal: controller.signal,
        });

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          throw new Error(err.error || 'Не удалось сохранить документ');
        }

        const saved = await saveRes.json();
        setStage('done');
        setProgress(100);
        return saved.document as DocumentRecord;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          setStage('idle');
          setProgress(0);
          return null;
        }
        const message =
          error instanceof Error ? error.message : 'Сервер перегружен, попробуйте через минуту';
        setStage('error');
        setErrorMessage(message);
        return null;
      } finally {
        isRunningRef.current = false;
        setCustomStageLabel(null);
      }
    },
    []
  );

  return {
    stage,
    stageLabel: customStageLabel || STAGE_LABELS[stage],
    progress,
    isProcessing:
      stage === 'filtering' ||
      stage === 'simplifying' ||
      stage === 'glossary' ||
      stage === 'facts' ||
      stage === 'saving',
    errorMessage,
    run,
    cancel,
    resetStatus: () => {
      setStage('idle');
      setCustomStageLabel(null);
      setProgress(0);
      setErrorMessage(null);
    },
  };
}
