'use client';

import React from 'react';
import AboutClient, { type AboutPageContent } from '@/app/(site)/(marketing)/about/AboutClient';
import PrivacyPolicyClient from '@/app/(site)/(marketing)/privacy-policy/PrivacyPolicyClient';
import TermsView from '@/app/(site)/(marketing)/terms/TermsView';
import { PageTextEditor } from '@/components/admin/editors/PageTextEditor';
import { ABOUT_HERO, ABOUT_SECTION_KEYS, readAboutSection, welcomeBlocks } from '@/data/aboutSections';
import { BUILT_IN_PAGES } from '@/data/pageText';
import type { FromPage } from '@/lib/editable';
import PageControls from '../PageControls';
import { useDraft } from '../useDraft';

const sendText = (id: string, content: any) =>
  window.parent.postMessage({ type: 'ctc-rich', id, content } satisfies FromPage, window.location.origin);

/** The page's formatted text, ready to type in. A page without saved text starts from the standard text. */
function TextEditors({ slug, blocks }: { slug: string; blocks: any[] }) {
  return (
    <div data-control="" className="text-left">
      {blocks.length === 0 ? (
        <PageTextEditor
          startFrom={BUILT_IN_PAGES[slug].html}
          reportStart={false}
          onChange={(content) => sendText('new', content)}
        />
      ) : (
        blocks.map((block) => (
          <PageTextEditor
            key={block._tempId}
            value={block.content}
            startFrom={block._startFrom}
            reportStart={false}
            onChange={(content) => sendText(block._tempId, content)}
          />
        ))
      )}
    </div>
  );
}

export default function PagePreviewClient() {
  const state = useDraft();
  if (!state) return <p className="p-10 text-center text-gray-600">Loading the page…</p>;

  const { draft, revision, focus } = state;
  const { slug, layout } = draft;
  const isAbout = slug === 'about';

  const renderPage = () => {
    if (isAbout) {
      const hero = layout.find((block) => block.blockType === 'hero');
      return (
        <AboutClient
          editable
          hero={{
            title: hero ? hero.title || '' : ABOUT_HERO.title,
            subtitle: hero ? hero.subtitle || '' : ABOUT_HERO.subtitle,
            image: hero?.image?.url || ABOUT_HERO.image,
          }}
          introHtml=""
          introEditor={<TextEditors slug={slug} blocks={welcomeBlocks(layout)} />}
          sections={
            Object.fromEntries(
              ABOUT_SECTION_KEYS.map((key) => [key, readAboutSection(key, layout)])
            ) as AboutPageContent['sections']
          }
        />
      );
    }
    const editor = <TextEditors slug={slug} blocks={layout} />;
    return slug === 'terms' ? (
      <TermsView title={draft.title} editor={editor} />
    ) : (
      <PrivacyPolicyClient html="" lastUpdated="changes by itself when you edit the text" editor={editor} />
    );
  };

  return (
    <>
      {/* Typing changes this part directly, so each new revision starts from fresh elements. */}
      <div key={revision} className="ctc-page">
        {renderPage()}
      </div>
      <PageControls revision={revision} focus={focus} photo={isAbout} />
    </>
  );
}
