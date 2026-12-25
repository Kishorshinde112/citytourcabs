'use client';

import React from 'react';
import TourDetailClient from '@/app/(site)/(marketing)/tours/[slug]/TourDetailClient';
import MumbaiDarshanClient from '@/app/(site)/(marketing)/tours/mumbai-darshan/MumbaiDarshanClient';
import { buildTourPage } from '@/modules/tours/buildTourPage';
import { resolveTourText, STANDARD_PLACES_HEADING, standardTourText } from '@/modules/tours/pageText';
import PageControls from '../PageControls';
import { useDraft } from '../useDraft';

export default function TourPreviewClient() {
  const state = useDraft();
  if (!state) return <p className="p-10 text-center text-gray-600">Loading the page…</p>;

  const { draft, revision, focus } = state;
  const details = draft.layout.find((block) => block.blockType === 'tourDetails') || {};
  const text = resolveTourText(draft.slug, draft.title, draft.layout);

  const standard = {
    attractionTitle: STANDARD_PLACES_HEADING,
    ...Object.fromEntries(
      Object.entries(standardTourText(draft.slug, draft.title)).map(([name, wording]) => [`text.${name}`, wording])
    ),
  };

  return (
    <>
      {/* Typing changes this part directly, so each new revision starts from fresh elements. */}
      <div key={revision} className="ctc-page">
        {draft.slug === 'mumbai-darshan' ? (
          <MumbaiDarshanClient
            cmsContent={{
              ...details,
              title: draft.title,
              text,
              rules: (details.rules || []).map((rule: { text: string }) => rule.text),
              editable: true,
            }}
          />
        ) : (
          <TourDetailClient slug={draft.slug} data={buildTourPage(details, draft, text, true)} />
        )}
      </div>
      <PageControls revision={revision} focus={focus} photo standard={standard} />
    </>
  );
}
