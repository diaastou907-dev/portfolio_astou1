import type { MetadataRoute } from 'next';
import { getSeoSettings } from '@/lib/content';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoSettings();
  return { rules: { userAgent: '*', allow: seo.allow_indexing ? '/' : undefined, disallow: seo.allow_indexing ? undefined : '/' }, sitemap: `${seo.canonical_url.replace(/\/$/, '')}/sitemap.xml` };
}
