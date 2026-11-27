'use client';

import React, { useState } from 'react';
import { CircleX, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface UrlInputProps {
  disabled?: boolean;
  onExtracted: (data: { text: string; title: string; url: string }) => void;
}

export function UrlInput({ disabled, onExtracted }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Введите ссылку на статью');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/parse-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Не удалось загрузить статью по ссылке');
      }

      onExtracted({
        text: data.text,
        title: data.title,
        url: data.url,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить статью по ссылке');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor="article-url-input" className="block font-body font-medium text-sm text-primary">
        Ссылка на статью
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2
            className="h-5 w-5 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="article-url-input"
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            disabled={disabled || loading}
            placeholder="https://…"
            aria-invalid={Boolean(error)}
            className={cn(
              'w-full h-[48px] pl-11 pr-4 rounded-md font-body text-md text-primary placeholder:text-secondary transition-colors',
              error
                ? 'bg-[#FFFBFB] border-2 border-danger-text'
                : 'bg-surface border border-border-strong hover:border-tertiary focus:border-2 focus:border-accent',
              (disabled || loading) && 'bg-sunken text-tertiary cursor-not-allowed'
            )}
          />
        </div>
        <Button
          variant="secondary"
          loading={loading}
          disabled={disabled || !url.trim()}
          onClick={handleFetch}
          className="shrink-0"
        >
          Загрузить
        </Button>
      </div>
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-danger-text">
          <CircleX className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
