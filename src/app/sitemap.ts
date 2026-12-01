import type {MetadataRoute} from 'next';
import {navigationPaths, type NavigationPage} from '@/i18n/navigation';
import {locales, pagePath, siteUrl} from '@/lib/site';

export const dynamic = 'force-static';

// Absolute URLs are required by the sitemap protocol, so the sitemap stays
// empty until NEXT_PUBLIC_SITE_URL is set to the confirmed production domain.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  const pages = Object.keys(navigationPaths) as NavigationPage[];
  return pages.flatMap(page => locales.map(locale => ({
    url: `${siteUrl}${pagePath(locale, page)}`,
    changeFrequency: page === 'privacy' || page === 'terms' ? 'yearly' : 'monthly',
    priority: page === 'home' ? 1 : page === 'privacy' || page === 'terms' ? 0.3 : 0.8,
    alternates: {languages: {'fr-CA': `${siteUrl}${pagePath('fr', page)}`, 'en-CA': `${siteUrl}${pagePath('en', page)}`}},
  })));
}
