import React from 'react';
import type { Metadata } from 'next';
import { Caveat, Poppins, Reddit_Sans } from 'next/font/google';
import '@/app/(site)/globals.css';
import './preview.css';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-poppins', display: 'swap' });
const redditSans = Reddit_Sans({ subsets: ['latin'], weight: ['700'], variable: '--font-reddit', display: 'swap', preload: false });
const caveat = Caveat({ subsets: ['latin'], weight: ['400'], variable: '--font-caveat', display: 'swap', preload: false });

export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } };

/** The website's styles without its menus, popups and visitor tracking. */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${redditSans.variable} ${caveat.variable}`}>
      <body className={`${poppins.className} bg-white text-gray-900 font-sans antialiased`}>{children}</body>
    </html>
  );
}
