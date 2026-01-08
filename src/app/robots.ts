// ========================================
// Salt Lake Soaring - Robots.txt
// ========================================

import type { MetadataRoute } from 'next';
import { META } from '@/lib/constants';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: `${META.url}/sitemap.xml`,
  };
}
