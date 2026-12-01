import type {Metadata} from 'next';
import {LegalPage} from '@/components/legal-page';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.privacy;
  return pageMetadata(l, 'privacy', p.metaTitle, p.description);
}

export default async function PrivacyPage(props: LocaleParams) {
  return <LegalPage locale={await pageLocale(props)} page="privacy"/>;
}
