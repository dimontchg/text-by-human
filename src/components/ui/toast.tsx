'use client';

import React from 'react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[600] bg-primary text-white text-[15px] font-medium px-4 py-3 rounded-md shadow-md whitespace-nowrap"
    >
      {message}
    </div>
  );
}
