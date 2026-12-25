'use client';

import { useEffect, useState } from 'react';
import type { FromPage, ToPage } from '@/lib/editable';

/** Receives the draft from the admin editor that shows this page in a frame. */
export function useDraft(): ToPage | null {
  const [state, setState] = useState<ToPage | null>(null);

  useEffect(() => {
    const origin = window.location.origin;
    const receive = (e: MessageEvent) => {
      if (e.origin === origin && e.source === window.parent && e.data?.type === 'ctc-draft') setState(e.data);
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'ctc-ready' } satisfies FromPage, origin);
    return () => window.removeEventListener('message', receive);
  }, []);

  return state;
}
