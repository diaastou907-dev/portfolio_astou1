import type { Metadata } from 'next';
import { getSeoSettings } from '@/lib/content';
import { DestructiveActionGuard } from '@/components/DestructiveActionGuard';
import { AdminFormPendingGuard } from '@/components/AdminFormPendingGuard';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const canonical = new URL(seo.canonical_url);
  return {
    metadataBase: canonical,
    title: seo.title,
    description: seo.description,
    alternates: { canonical: canonical.toString() },
    robots: seo.allow_indexing ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: 'website', locale: 'fr_FR', url: canonical.toString(), title: seo.title, description: seo.description, images: seo.og_image_url ? [{ url: seo.og_image_url }] : undefined },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description, images: seo.og_image_url ? [seo.og_image_url] : undefined }
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><DestructiveActionGuard /><AdminFormPendingGuard />{children}</body></html>;
}
