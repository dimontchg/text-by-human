'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateRu, stripHtml } from '@/lib/utils';
import type { DocumentRecord, SourceType } from '@/types';

const SOURCE_LABELS: Record<SourceType, string> = {
  text: 'Текст',
  pdf: 'PDF',
  docx: 'DOCX',
  image: 'Фото',
  url: 'Ссылка',
};

interface DocumentCardProps {
  doc: DocumentRecord;
  onDelete: (id: string) => Promise<void>;
}

export function DocumentCard({ doc, onDelete }: DocumentCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3500);
    return () => clearTimeout(timer);
  }, [confirming]);

  const preview = stripHtml(doc.simplifiedText);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(doc.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="rounded-lg border border-border bg-surface p-5 flex flex-col justify-between gap-4 hover:border-border-strong hover:shadow-sm transition-all">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-[13px] text-secondary">
          <time dateTime={doc.createdAt}>{formatDateRu(doc.createdAt)}</time>
          <span className="rounded-sm bg-sunken px-2 py-0.5 text-xs font-medium text-secondary">
            {SOURCE_LABELS[doc.sourceType] || 'Текст'}
          </span>
        </div>

        <h2 className="font-display font-semibold text-[17px] text-primary line-clamp-2">
          {doc.title}
        </h2>

        <p className="text-[15px] text-secondary line-clamp-2 leading-[1.5]">{preview}</p>
      </div>

      {confirming ? (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
          <span className="text-sm font-medium text-danger-text">Удалить документ?</span>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              loading={deleting}
              className="h-[44px] px-3 text-sm"
            >
              Да
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirming(false)}
              disabled={deleting}
              className="px-3 text-sm"
            >
              Отмена
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pt-2">
          <Link
            href={`/result/${doc.id}`}
            className="inline-flex items-center justify-center h-[44px] px-4 rounded-md bg-surface border border-border-strong text-[15px] font-medium text-primary hover:bg-sunken transition-colors"
          >
            Открыть
          </Link>
          <Button
            variant="icon"
            onClick={() => setConfirming(true)}
            aria-label={`Удалить документ «${doc.title}»`}
            className="hover:text-danger-text hover:bg-danger-bg"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </article>
  );
}
