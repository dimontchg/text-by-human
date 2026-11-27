'use client';

import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSettingsStore } from '@/stores/settings-store';

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const hydrateFromUser = useSettingsStore((s) => s.hydrateFromUser);

  useEffect(() => {
    if (session?.user) {
      hydrateFromUser(session.user.fontSize ?? 1.0, session.user.dyslexiaMode ?? false);
    }
  }, [session, hydrateFromUser]);

  return <>{children}</>;
}
