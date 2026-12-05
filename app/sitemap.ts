import type { MetadataRoute } from 'next';
import { getSeoSettings } from '@/lib/content';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeoSettings();
  if (!seo.allow_indexing) return [];
  const baseUrl = seo.canonical_url.replace(/\/$/, '');
  return [{ url: `${baseUrl}/`, changeFrequency: 'monthly', priority: 1 }, { url: `${baseUrl}/cv`, changeFrequency: 'monthly', priority: 0.6 }];
}
