'use client';

import React from 'react';
import { SessionProvider } from 'next-auth/react';
import { AccessibilityProvider } from '@/components/accessibility/accessibility-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AccessibilityProvider>{children}</AccessibilityProvider>
    </SessionProvider>
  );
}
