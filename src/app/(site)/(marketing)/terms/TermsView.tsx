import React from 'react';
import { fieldProps } from '@/lib/editable';

const TEXT_CLASS =
  'page-text text-gray-700 leading-relaxed text-sm sm:text-base [&_h2]:mb-4 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900';

export default function TermsView({
  title,
  html = '',
  editor,
}: {
  title: string;
  html?: string;
  /** Shown in place of the text by the admin's page editor. */
  editor?: React.ReactNode;
}) {
  return (
    <div className="bg-white text-gray-900 py-16 px-4">
      <div className="container mx-auto max-w-4xl space-y-8">
        <h1
          {...fieldProps(Boolean(editor), 'title')}
          className="text-3xl md:text-4xl font-bold font-[Reddit_Sans] text-gray-900 border-b border-gray-200 pb-4"
        >
          {title}
        </h1>
        {editor ? (
          <div className={TEXT_CLASS}>{editor}</div>
        ) : (
          <div className={TEXT_CLASS} dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>
    </div>
  );
}
