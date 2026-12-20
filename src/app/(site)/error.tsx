'use client';

import React, { useEffect, useState } from 'react';

export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    console.error('[Application Error]', error);
    try {
      const key = `ctc_auto_recover_${window.location.pathname}`;
      const prev = Number(window.sessionStorage.getItem(key) || '0');
      const now = Date.now();
      if (!prev || now - prev > 15000) {
        window.sessionStorage.setItem(key, String(now));
        window.location.reload();
        return;
      }
    } catch {
      // If sessionStorage is unavailable, show manual hard-reload controls without looping.
    }
    setShowFallback(true);
  }, [error]);

  if (!showFallback) {
    return (
      <div className="min-h-[70vh] relative" aria-busy="true" aria-live="polite">
        <div className="fixed top-0 inset-x-0 z-50 h-1 bg-gradient-to-r from-[#0F6EB8] via-orange-500 to-[#0F6EB8] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gray-50 text-gray-900">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-2xl font-bold font-display text-gray-900">
          Something went wrong
        </h1>
        <p className="text-gray-700 text-sm">
          We encountered an unexpected error while loading this page. Please try refreshing.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#0F6EB8] text-white font-medium hover:bg-[#0B5591] transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <a
            href="/"
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg border border-gray-300 text-gray-800 font-medium hover:bg-gray-100 transition-colors"
          >
            Go to Home
          </a>
        </div>
      </div>
    </div>
  );
}
