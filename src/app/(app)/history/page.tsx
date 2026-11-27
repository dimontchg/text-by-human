'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Clock, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/navigation/app-shell';
import { DocumentCard } from '@/components/document-list/document-card';
import { OfflineBanner } from '@/components/offline-banner/offline-banner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Toast } from '@/components/ui/toast';
import { useDailyLimit } from '@/hooks/use-daily-limit';
import { getOfflineCachedDocuments, useOffline } from '@/hooks/use-offline';
import type { DocumentRecord } from '@/types';

export default function HistoryPage() {
  const { data: session } = useSession();
  const { status: limitStatus } = useDailyLimit();
  const { isOnline } = useOffline();

  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadDocuments = useCallback(async (targetPage: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?page=${targetPage}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents);
        setTotalPages(data.pagination.totalPages);
        return;
      }
      throw new Error('Failed');
    } catch {
      const cached = await getOfflineCachedDocuments();
      setDocuments(cached);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments(page);
  }, [page, loadDocuments]);

  const handleDeleteOne = async (id: string) => {
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      showToast('Документ удалён');
    }
  };

  const handleDeleteAll = async () => {
    setDeletingAll(true);
    try {
      const res = await fetch('/api/documents', { method: 'DELETE' });
      if (res.ok) {
        setDocuments([]);
        setTotalPages(1);
        setPage(1);
        setDeleteAllOpen(false);
        showToast('История очищена');
      }
    } finally {
      setDeletingAll(false);
    }
  };

  return (
    <AppShell
      usedToday={limitStatus.used}
      dailyLimit={limitStatus.limit}
      userName={session?.user?.name}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl text-primary">
              История документов
            </h1>
            <p className="text-sm text-secondary mt-1">
              {limitStatus.used} документов из {limitStatus.limit} использовано сегодня
            </p>
          </div>

          {documents.length > 0 && isOnline && (
            <Button variant="ghost" onClick={() => setDeleteAllOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Удалить всё
            </Button>
          )}
        </div>

        <OfflineBanner isOnline={isOnline} />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="skeleton h-48 rounded-lg" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center flex flex-col items-center gap-4">
            <Clock className="h-12 w-12 text-tertiary" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-lg text-primary">
                Пока нет сохранённых документов
              </h2>
              <p className="text-[15px] text-secondary max-w-[40ch]">
                Упростите первый текст на главной странице — он автоматически появится здесь.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-md bg-accent text-inverse font-display font-semibold text-base hover:bg-accent-hover transition-colors"
            >
              Перейти на главную
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} onDelete={handleDeleteOne} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Назад
                </Button>
                <span className="text-sm text-secondary tabular-nums">
                  Страница {page} из {totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Вперёд
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        open={deleteAllOpen}
        onClose={() => setDeleteAllOpen(false)}
        title="Удалить все документы?"
      >
        <div className="space-y-4">
          <p className="text-base text-secondary">
            Все сохранённые документы из вашей истории будут удалены безвозвратно.
          </p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setDeleteAllOpen(false)}
              disabled={deletingAll}
            >
              Отмена
            </Button>
            <Button variant="dangerSolid" onClick={handleDeleteAll} loading={deletingAll}>
              Удалить всё
            </Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}
