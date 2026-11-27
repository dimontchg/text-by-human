'use client';

import React, { useRef, useState } from 'react';
import { Camera, CircleX, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  disabled?: boolean;
  onExtracted: (data: {
    text: string;
    sourceType: 'pdf' | 'docx' | 'image';
    sourceFileUrl: string;
    fileName: string;
  }) => void;
}

export function FileUpload({ disabled, onExtracted }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedInfo, setUploadedInfo] = useState<{
    name: string;
    chars: number;
  } | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    file: File;
    url: string;
  } | null>(null);

  const processFile = async (file: File) => {
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Не удалось извлечь текст из файла');
      }

      setUploadedInfo({
        name: data.fileName || file.name,
        chars: (data.text as string).length,
      });

      onExtracted({
        text: data.text,
        sourceType: data.sourceType,
        sourceFileUrl: data.sourceFileUrl,
        fileName: data.fileName || file.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось извлечь текст из файла');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewImage({ file, url });
      setError(null);
      return;
    }

    processFile(file);
  };

  const handleConfirmPhoto = async () => {
    if (!previewImage) return;
    const file = previewImage.file;
    URL.revokeObjectURL(previewImage.url);
    setPreviewImage(null);
    await processFile(file);
  };

  const handleCancelPhoto = () => {
    if (previewImage) {
      URL.revokeObjectURL(previewImage.url);
      setPreviewImage(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || loading) return;
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewImage({ file, url });
      return;
    }
    processFile(file);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,image/jpeg,image/png"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Выбрать файл PDF, DOCX или изображение"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Сфотографировать страницу"
      />

      {previewImage && (
        <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
          <div className="font-display font-semibold text-base text-primary">
            Предпросмотр фото страницы
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewImage.url}
            alt="Предпросмотр загруженной страницы"
            className="max-h-64 w-full object-contain rounded-md bg-sunken"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="primary" onClick={handleConfirmPhoto} loading={loading}>
              Распознать текст (OCR)
            </Button>
            <Button variant="ghost" onClick={handleCancelPhoto} disabled={loading}>
              Отмена
            </Button>
          </div>
        </div>
      )}

      {uploadedInfo && !previewImage && (
        <div className="rounded-lg border border-border bg-surface p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-medium text-[15px] text-primary truncate">
                {uploadedInfo.name}
              </div>
              <div className="text-sm text-success-text">
                Текст извлечён, {uploadedInfo.chars.toLocaleString('ru-RU')} символов
              </div>
            </div>
          </div>
          <Button
            variant="icon"
            onClick={() => setUploadedInfo(null)}
            aria-label="Убрать прикреплённый файл"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Мобильный вид (sm): две кнопки рядом */}
      <div className="grid grid-cols-2 gap-2 md:hidden">
        <Button
          variant="secondary"
          disabled={disabled || loading}
          loading={loading}
          onClick={() => fileInputRef.current?.click()}
          className="px-3 text-sm"
        >
          <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
          Загрузить файл
        </Button>
        <Button
          variant="secondary"
          disabled={disabled || loading}
          onClick={() => cameraInputRef.current?.click()}
          className="px-3 text-sm"
        >
          <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
          Сфотограф.
        </Button>
      </div>
      <p className="text-sm text-secondary md:hidden">PDF или DOCX, до 20 страниц · фото 1 стр.</p>

      {/* Планшет и десктоп (md+): Drag & Drop зона + кнопки */}
      <div className="hidden md:block space-y-3">
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          onClick={() => !disabled && !loading && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled && !loading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !loading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer select-none',
            isDragging
              ? 'bg-accent-tint border-solid border-accent'
              : error
                ? 'bg-[#FFFBFB] border-danger-text'
                : 'bg-sunken border-border-strong hover:bg-[#EBE5DC] hover:border-accent',
            disabled && 'opacity-60 cursor-not-allowed'
          )}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-primary">
              <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden="true" />
              <span className="font-display font-semibold text-[18px]">
                Извлекаем текст из файла…
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-8 w-8 text-secondary" aria-hidden="true" />
              <span className="font-display font-semibold text-[18px] text-primary">
                {isDragging ? 'Отпустите файл' : 'Перетащите файл сюда'}
              </span>
              <span className="text-sm text-secondary">
                PDF или DOCX, до 20 страниц · или фото (.jpg, .png) 1 страница
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            disabled={disabled || loading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Загрузить файл
          </Button>
          <Button
            variant="secondary"
            disabled={disabled || loading}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Сфотографировать
          </Button>
        </div>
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
