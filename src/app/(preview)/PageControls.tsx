'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { FromPage, RowMove } from '@/lib/editable';

const ADD_LABELS: Record<string, string> = {
  rate: '+ Add vehicle',
  place: '+ Add a place',
  rule: '+ Add a rule',
};

const tell = (message: FromPage) => window.parent.postMessage(message, window.location.origin);

/** What the element says now, without the browser's extra line break in an emptied box. */
const plainTextOf = (el: HTMLElement) => el.innerText.replace(/\u00a0/g, ' ').replace(/\n+$/, '').trim();

/** Turns highlights and links back into the marks they are saved as. */
function markedTextOf(node: Node): string {
  if (node.nodeName === 'BR') return '\n';
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
  const inner = [...node.childNodes].map(markedTextOf).join('');
  if (!(node instanceof HTMLElement) || !inner) return inner;
  if (node.dataset.link) return `[${inner}](${node.dataset.link})`;
  return 'highlight' in node.dataset ? `**${inner}**` : inner;
}

const textOf = (el: HTMLElement) =>
  'marked' in el.dataset ? markedTextOf(el).replace(/\u00a0/g, ' ').trim() : plainTextOf(el);

interface Row {
  list: string;
  index: number;
  count: number;
  top: number;
  right: number;
}

/**
 * Makes the marked texts typeable and adds the small buttons for rows, lists and the photo.
 * `revision` changes whenever the page is drawn again.
 */
export default function PageControls({
  revision,
  focus,
  photo,
  standard,
}: {
  revision: number;
  focus?: string;
  /** Whether the page's first section has a photo that can be changed. */
  photo?: boolean;
  /** Wording, by field name, that the website shows while a field is empty. */
  standard?: Record<string, string>;
}) {
  const [row, setRow] = useState<Row | null>(null);
  const standardWording = useRef(standard);
  standardWording.current = standard;

  useEffect(() => {
    setRow(null);
    const added: HTMLElement[] = [];
    const button = (label: string, onClick: () => void, className = '') => {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.dataset.control = '';
      el.className = `ctc-page-btn ${className}`;
      el.addEventListener('click', onClick);
      added.push(el);
      return el;
    };

    document.querySelectorAll<HTMLElement>('[data-field]').forEach((el) => {
      try {
        el.contentEditable = 'plaintext-only';
      } catch {
        // Older browsers refuse plaintext-only; their pastes are cleaned below.
        el.contentEditable = 'true';
      }
      el.spellcheck = false;
      // An empty price is drawn as a dash; empty the box so typing does not append to it.
      if (/^rate\.\d+\.\d+$/.test(el.dataset.field!) && el.textContent?.trim() === '-') el.textContent = '';
    });

    document.querySelectorAll<HTMLElement>('[data-list]').forEach((el) => {
      const list = el.dataset.list as string;
      const after = el.closest('table') || el;
      after.after(button(ADD_LABELS[list] || '+ Add a card', () => tell({ type: 'ctc-row', list, index: -1, move: 'add' })));
      if (list === 'rate') after.after(button('Add or remove packages', () => tell({ type: 'ctc-packages' })));
    });

    if (photo) document.querySelector('section')?.append(button('Change photo', () => tell({ type: 'ctc-photo' }), 'ctc-page-btn--photo'));

    if (focus) {
      const el = document.querySelector<HTMLElement>(`[data-field="${focus}"]`);
      el?.scrollIntoView({ block: 'center' });
      el?.focus();
    }
    return () => added.forEach((el) => el.remove());
  }, [revision, focus, photo]);

  useEffect(() => {
    const field = (target: EventTarget | null) => (target as Element | null)?.closest?.<HTMLElement>('[data-field]') ?? null;

    const onInput = (e: Event) => {
      const el = field(e.target);
      if (!el) return;
      const value = textOf(el);
      // Leaves the element truly empty, so its grey hint shows.
      if (!value && el.childNodes.length) el.textContent = '';
      tell({ type: 'ctc-text', field: el.dataset.field!, value });
    };
    const onBlur = (e: FocusEvent) => {
      const el = field(e.target);
      // Standard wording comes back when a heading is emptied. Only this element changes, so the
      // text the admin clicked next keeps the cursor.
      const wording = el && !textOf(el) && standardWording.current?.[el.dataset.field!];
      if (el && wording) el.textContent = wording;
    };
    const onKey = (e: KeyboardEvent) => {
      const el = field(e.target);
      if (!el || e.key !== 'Enter' || e.isComposing) return;
      if ('multiline' in el.dataset) return;
      e.preventDefault();
      el.blur();
    };
    const onPaste = (e: ClipboardEvent) => {
      const el = field(e.target);
      if (!el) return;
      e.preventDefault();
      const text = e.clipboardData?.getData('text/plain') || '';
      document.execCommand('insertText', false, 'multiline' in el.dataset ? text : text.replace(/\s+/g, ' ').trim());
    };
    // Links and buttons of the page itself do nothing here.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('[data-control]')) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const showRow = (e: Event) => {
      // Scrolling moves the page under a still mouse; only a mouse that really moved picks a row.
      if (e instanceof MouseEvent && !e.movementX && !e.movementY) return;
      const target = e.target as Element;
      if (target.closest('[data-control]')) return;
      const el = target.closest<HTMLElement>('[data-row]');
      if (!el) return;
      const [list, index] = el.dataset.row!.split('.');
      const box = el.getBoundingClientRect();
      const next: Row = {
        list,
        index: Number(index),
        count: document.querySelectorAll(`[data-row^="${list}."]`).length,
        top: box.top + window.scrollY,
        right: Math.max(4, document.documentElement.clientWidth - Math.min(box.right, document.documentElement.clientWidth)),
      };
      setRow((now) => (now && now.list === next.list && now.index === next.index && now.top === next.top ? now : next));
    };

    const onSubmit = (e: Event) => e.preventDefault();

    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('input', onInput);
    document.addEventListener('focusout', onBlur);
    document.addEventListener('keydown', onKey);
    document.addEventListener('paste', onPaste);
    document.addEventListener('click', onClick, true);
    document.addEventListener('focusin', showRow);
    document.addEventListener('mousemove', showRow);
    return () => {
      document.removeEventListener('submit', onSubmit, true);
      document.removeEventListener('input', onInput);
      document.removeEventListener('focusout', onBlur);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('focusin', showRow);
      document.removeEventListener('mousemove', showRow);
    };
  }, []);

  if (!row) return null;
  const act = (move: RowMove) => tell({ type: 'ctc-row', list: row.list, index: row.index, move });

  return (
    <div data-control="" className="ctc-page-row" style={{ top: row.top, right: row.right }} onMouseDown={(e) => e.preventDefault()}>
      <button type="button" aria-label="Move up" title="Move up" disabled={row.index === 0} onClick={() => act('up')}>
        ↑
      </button>
      <button type="button" aria-label="Move down" title="Move down" disabled={row.index === row.count - 1} onClick={() => act('down')}>
        ↓
      </button>
      <button type="button" aria-label="Remove" onClick={() => act('remove')}>
        Remove
      </button>
    </div>
  );
}
