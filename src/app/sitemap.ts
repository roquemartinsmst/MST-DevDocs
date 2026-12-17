import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { siteUrl } from '@/lib/shared';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
    ...source
      .getPages()
      .filter((p) => p.data.status !== 'draft')
      .map((p) => ({
        url: `${siteUrl}${p.url}`,
        lastModified: p.data.lastReviewed,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
  ];
}
