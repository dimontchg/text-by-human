'use client';

import { useEffect, useState, useCallback } from 'react';
import type { DocumentRecord } from '@/types';

const DB_NAME = 'text-by-human-offline';
const STORE_NAME = 'recent_documents';
const MAX_CACHED_DOCS = 3;

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function cacheDocumentOffline(doc: DocumentRecord): Promise<void> {
  try {
    const db = await openOfflineDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(doc);

    const allReq = store.getAll();
    allReq.onsuccess = () => {
      const all = (allReq.result as DocumentRecord[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      if (all.length > MAX_CACHED_DOCS) {
        for (const extra of all.slice(MAX_CACHED_DOCS)) {
          store.delete(extra.id);
        }
      }
    };
  } catch {
    // Резервное сохранение в localStorage
    try {
      const raw = localStorage.getItem(STORE_NAME);
      const existing: DocumentRecord[] = raw ? JSON.parse(raw) : [];
      const filtered = existing.filter((d) => d.id !== doc.id);
      const next = [doc, ...filtered].slice(0, MAX_CACHED_DOCS);
      localStorage.setItem(STORE_NAME, JSON.stringify(next));
    } catch {
      // Игнорируем ошибку переполнения
    }
  }
}

export async function getOfflineCachedDocuments(): Promise<DocumentRecord[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = (req.result as DocumentRecord[]).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        resolve(list.slice(0, MAX_CACHED_DOCS));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    try {
      const raw = localStorage.getItem(STORE_NAME);
      return raw ? (JSON.parse(raw) as DocumentRecord[]) : [];
    } catch {
      return [];
    }
  }
}

export function useOffline() {
  const [isOnline, setIsOnline] = useState(true);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      setTimeout(() => setJustReconnected(false), 3000);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getCached = useCallback(() => getOfflineCachedDocuments(), []);

  return { isOnline, justReconnected, getCached };
}
