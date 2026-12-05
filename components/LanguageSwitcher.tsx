import type { Locale } from '@/lib/content';

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  return <nav aria-label="Choisir la langue" className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em]">
    <a href="?lang=fr" aria-current={locale === 'fr' ? 'page' : undefined} className={locale === 'fr' ? 'text-ink' : 'text-muted'}>FR</a>
    <span aria-hidden="true" className="text-line">/</span>
    <a href="?lang=en" aria-current={locale === 'en' ? 'page' : undefined} className={locale === 'en' ? 'text-ink' : 'text-muted'}>EN</a>
  </nav>;
}
