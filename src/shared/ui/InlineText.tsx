import React from 'react';
import Link from 'next/link';
import { fieldProps } from '@/lib/editable';

/**
 * Plain text with two simple marks admins can type: **highlight** and [words](/link).
 * Only site paths, web, phone and email links are followed; anything else stays as text.
 */
export default function InlineText({
  text,
  highlightClass = 'font-semibold',
  linkClass = 'underline font-semibold',
  field,
  multiline,
}: {
  text: string;
  highlightClass?: string;
  linkClass?: string;
  /** Set only by the admin's page editor: makes the text typeable under this field name. */
  field?: string;
  multiline?: boolean;
}) {
  const parts = (
    <>
      {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\n)/).map((part, i) => {
        if (part === '\n') return <br key={i} />;
        const highlight = part.match(/^\*\*([^*]+)\*\*$/);
        if (highlight) {
          return (
            <span key={i} {...(field ? { 'data-highlight': '' } : {})} className={highlightClass}>
              {highlight[1]}
            </span>
          );
        }
        const link = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/(?!\/)|tel:|mailto:|#)[^)\s]*)\)$/i);
        if (link) {
          return (
            <Link key={i} href={link[2]} {...(field ? { 'data-link': link[2] } : {})} className={linkClass}>
              {link[1]}
            </Link>
          );
        }
        return part;
      })}
    </>
  );

  if (!field) return parts;
  return <span {...fieldProps(true, field, { marked: true, multiline })}>{parts}</span>;
}
