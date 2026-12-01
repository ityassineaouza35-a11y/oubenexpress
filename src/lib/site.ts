import type {Metadata} from 'next';
import {navigationPaths, type NavigationPage} from '@/i18n/navigation';
import type {Locale} from '@/i18n/content';

// The production domain has not been confirmed. Set NEXT_PUBLIC_SITE_URL
// (e.g. https://www.example.com, without a trailing slash) at build time to
// enable canonical URLs, hreflang alternates, Open Graph URLs, the sitemap
// and URL-based structured data. Nothing domain-dependent is emitted without it.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');

// Optional form-processing endpoint (e.g. Formspree, Basin, Getform). When set,
// the inquiry form POSTs JSON to it; otherwise it prepares an email instead.
export const inquiryEndpoint = (process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT ?? '').trim();

export const company = {
  name: 'Ouben Express Inc.',
  email: 'roubenzakri@gmail.com',
  phone: '+1 819-817-2190',
  phoneHref: 'tel:+18198172190',
} as const;

export const locales: Locale[] = ['fr', 'en'];
export const pagePath = (locale: Locale, page: NavigationPage) => `/${locale}/${navigationPaths[page]}`;
export const absoluteUrl = (path: string) => siteUrl ? `${siteUrl}${path}` : undefined;

export function pageMetadata(locale: Locale, page: NavigationPage, title: string, description: string): Metadata {
  const path = pagePath(locale, page);
  const ogLocale = locale === 'en' ? 'en_CA' : 'fr_CA';
  const metadata: Metadata = {
    title,
    description,
    openGraph: {title, description, type: 'website', siteName: company.name, locale: ogLocale, alternateLocale: locale === 'en' ? 'fr_CA' : 'en_CA'},
    twitter: {card: 'summary_large_image', title, description},
    robots: {index: true, follow: true},
  };
  if (siteUrl) {
    const image = {url: '/images/hero-computers.jpg', alt: company.name};
    metadata.metadataBase = new URL(siteUrl);
    metadata.alternates = {
      canonical: path,
      languages: {'fr-CA': pagePath('fr', page), 'en-CA': pagePath('en', page), 'x-default': pagePath('fr', page)},
    };
    metadata.openGraph = {...metadata.openGraph, url: path, images: [image]};
    metadata.twitter = {...metadata.twitter, images: [image.url]};
  } else {
    metadata.twitter = {...metadata.twitter, card: 'summary'};
  }
  return metadata;
}

export function organizationJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    email: company.email,
    telephone: '+1-819-817-2190',
    address: {'@type': 'PostalAddress', addressRegion: 'QC', addressCountry: 'CA'},
    areaServed: locale === 'en' ? ['Africa', 'Asia', 'Europe'] : ['Afrique', 'Asie', 'Europe'],
    knowsLanguage: ['fr', 'en'],
    ...(siteUrl ? {url: `${siteUrl}/${locale}/`} : {}),
  };
}
