'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Copy,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/navigation/app-shell';
import { ComparisonView } from '@/components/comparison-view/comparison-view';
import { GlossaryTable } from '@/components/glossary/glossary-table';
import { FactCheckList } from '@/components/fact-check/fact-check-list';
import { HighlightExplainPopup } from '@/components/highlight-explain/highlight-explain-popup';
import { Disclaimer } from '@/components/disclaimer/disclaimer';
import { Button } from '@/components/ui/button';
import { Toast } from '@/components/ui/toast';
import { useDocumentStore } from '@/stores/document-store';
import { useDailyLimit } from '@/hooks/use-daily-limit';
import { useHighlightExplain } from '@/hooks/use-highlight-explain';
import { cacheDocumentOffline, getOfflineCachedDocuments } from '@/hooks/use-offline';
import { formatDateRu, stripHtml } from '@/lib/utils';
import type { DocumentRecord, SimplificationLevel, SourceType } from '@/types';

const LEVEL_LABELS: Record<SimplificationLevel, string> = {
  beginner: 'Для новичка',
  student: 'Студент',
  concise: 'Коротко и по делу',
};

const SOURCE_LABELS: Record<SourceType, string> = {
  text: 'Текст',
  pdf: 'PDF',
  docx: 'DOCX',
  image: 'Фото',
  url: 'Ссылка',
};

export default function ResultPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const { status: limitStatus } = useDailyLimit();
  const { currentResult, resetDraft } = useDocumentStore();

  const [doc, setDoc] = useState<DocumentRecord | null>(
    currentResult && currentResult.id === params.id ? currentResult : null
  );
  const [loading, setLoading] = useState(!doc);
  const [error, setError] = useState<string | null>(null);
  const [sideTab, setSideTab] = useState<'glossary' | 'facts'>('glossary');
  const [toast, setToast] = useState<string | null>(null);

  const textContainerRef = useRef<HTMLDivElement | null>(null);
  const highlight = useHighlightExplain(textContainerRef);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (currentResult && currentResult.id === params.id) {
      setDoc(currentResult);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/documents/${params.id}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setDoc(data.document);
            setLoading(false);
            cacheDocumentOffline(data.document).catch(() => undefined);
          }
          return;
        }
        throw new Error('Документ не найден');
      } catch {
        // Попытка загрузить из оффлайн-кэша
        const cached = await getOfflineCachedDocuments();
        const found = cached.find((item) => item.id === params.id);
        if (found && !cancelled) {
          setDoc(found);
        } else if (!cancelled) {
          setError('Не удалось загрузить документ');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [params.id, currentResult]);

  const handleCopy = async () => {
    if (!doc) return;
    const plain = stripHtml(doc.simplifiedText);
    await navigator.clipboard.writeText(plain);
    showToast('Скопировано');
  };

  const handleSave = async () => {
    if (!doc) return;
    await cacheDocumentOffline(doc);
    showToast('Сохранено в историю');
  };

  const handleNewText = () => {
    resetDraft();
    router.push('/');
  };

  return (
    <AppShell
      usedToday={limitStatus.used}
      dailyLimit={limitStatus.limit}
      userName={session?.user?.name}
    >
      {/* Хлебные крошки на md+ и «Назад» на sm */}
      <div className="mb-4">
        <Link
          href="/"
          className="md:hidden inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Назад
        </Link>
        <nav aria-label="Хлебные крошки" className="hidden md:flex items-center gap-2 text-[13px] text-secondary">
          <Link href="/" className="hover:text-primary">
            Главная
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-primary font-medium">Результат</span>
        </nav>
      </div>

      {loading && (
        <div className="space-y-4">
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-64 w-full" />
        </div>
      )}

      {error && !loading && (
        <div className="rounded-lg border border-danger-border bg-danger-bg p-6 text-center space-y-4">
          <h1 className="font-display font-semibold text-xl text-danger-text">{error}</h1>
          <Button variant="primary" onClick={() => router.push('/')}>
            На главную
          </Button>
        </div>
      )}

      {doc && !loading && (
        <>
          <div className="mb-6 space-y-2">
            <h1 className="font-display font-bold text-2xl md:text-3xl text-primary">
              {doc.title}
            </h1>
            <p className="text-[13px] text-secondary">
              {SOURCE_LABELS[doc.sourceType] || 'Текст'} · {formatDateRu(doc.createdAt)} ·{' '}
              {LEVEL_LABELS[doc.simplificationLevel] || 'Студент'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Левая колонка: текст (8/12) */}
            <div className="lg:col-span-8 space-y-6">
              <ComparisonView
                simplifiedHtml={doc.simplifiedText}
                originalText={doc.originalText}
                contentRef={textContainerRef}
              />

              {/* Глоссарий и факты под текстом на мобильных/планшетах (<lg) */}
              <div className="lg:hidden space-y-4">
                <div className="flex border-b border-border" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sideTab === 'glossary'}
                    onClick={() => setSideTab('glossary')}
                    className={`flex-1 h-[48px] inline-flex items-center justify-center gap-2 text-[15px] border-b-2 ${
                      sideTab === 'glossary'
                        ? 'border-accent text-primary font-semibold'
                        : 'border-transparent text-secondary'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Глоссарий ({doc.glossary.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sideTab === 'facts'}
                    onClick={() => setSideTab('facts')}
                    className={`flex-1 h-[48px] inline-flex items-center justify-center gap-2 text-[15px] border-b-2 ${
                      sideTab === 'facts'
                        ? 'border-accent text-primary font-semibold'
                        : 'border-transparent text-secondary'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Факты ({doc.factChecks.length})
                  </button>
                </div>

                {sideTab === 'glossary' ? (
                  <GlossaryTable items={doc.glossary} />
                ) : (
                  <FactCheckList items={doc.factChecks} />
                )}
              </div>

              {/* Действия */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                <Button variant="secondary" onClick={handleCopy}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Скопировать результат
                </Button>
                <Button variant="secondary" onClick={handleSave}>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  Сохранить в историю
                </Button>
                <Button variant="secondary" onClick={handleNewText}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Новый текст
                </Button>
              </div>

              <Disclaimer />
            </div>

            {/* Правая sticky панель на lg+ (4/12): Глоссарий / Проверка фактов */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-[88px] max-h-[calc(100vh-112px)] overflow-y-auto pr-2 space-y-4">
              <div className="flex border-b border-border bg-canvas sticky top-0 z-10" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'glossary'}
                  onClick={() => setSideTab('glossary')}
                  className={`flex-1 h-[48px] inline-flex items-center justify-center gap-2 text-[15px] border-b-2 ${
                    sideTab === 'glossary'
                      ? 'border-accent text-primary font-semibold'
                      : 'border-transparent text-secondary hover:text-primary'
                  }`}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Глоссарий ({doc.glossary.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'facts'}
                  onClick={() => setSideTab('facts')}
                  className={`flex-1 h-[48px] inline-flex items-center justify-center gap-2 text-[15px] border-b-2 ${
                    sideTab === 'facts'
                      ? 'border-accent text-primary font-semibold'
                      : 'border-transparent text-secondary hover:text-primary'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Факты ({doc.factChecks.length})
                </button>
              </div>

              {sideTab === 'glossary' ? (
                <GlossaryTable items={doc.glossary} compact />
              ) : (
                <FactCheckList items={doc.factChecks} />
              )}
            </aside>
          </div>

          <HighlightExplainPopup
            isOpen={highlight.isOpen}
            selectedText={highlight.selectedText}
            explanation={highlight.explanation}
            loading={highlight.loading}
            error={highlight.error}
            rect={highlight.rect}
            onClose={highlight.close}
            onRetry={highlight.retry}
          />
        </>
      )}

      <Toast message={toast} />
    </AppShell>
  );
}
