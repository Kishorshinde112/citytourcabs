import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // Uploaded photos are served from under /api/, which is otherwise closed to crawlers.
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/api/', '/booking-confirmed', '/enquiry-confirmed'],
      },
    ],
    sitemap: 'https://citytourcabs.in/sitemap.xml',
  };
}