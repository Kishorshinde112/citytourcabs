import React from 'react';

export default function MarketingLoading() {
  return (
    <div className="min-h-[60vh] relative" aria-busy="true" aria-live="polite">
      <div className="fixed top-0 inset-x-0 z-50 h-1 bg-gradient-to-r from-[#0F6EB8] via-orange-500 to-[#0F6EB8] animate-pulse" />
    </div>
  );
}
