import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/content';

export type LocaleParams = {params: Promise<{locale: string}>};

export function localeStaticParams() {
  return [{locale: 'fr'}, {locale: 'en'}];
}

/** Locale used for metadata: falls back to French like the rest of the site. */
export async function metadataLocale({params}: LocaleParams): Promise<Locale> {
  const {locale} = await params;
  return locale === 'en' ? 'en' : 'fr';
}

/** Locale for page rendering: unknown locales return a 404. */
export async function pageLocale({params}: LocaleParams): Promise<Locale> {
  const {locale} = await params;
  if (locale !== 'fr' && locale !== 'en') notFound();
  setRequestLocale(locale);
  return locale;
}
