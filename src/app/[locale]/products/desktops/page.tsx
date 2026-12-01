import type {Metadata} from 'next';
import {SiteShell} from '@/components/site-shell';
import {ContactSection, PageHero, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy, navigationPaths} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.desktops;
  return pageMetadata(l, 'desktops', p.metaTitle, p.description);
}

export default async function DesktopsPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.desktops;
  const n = navigationCopy[l];
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: n.products, page: 'products'}, {name: n.desktops, page: 'desktops'}];
  return <SiteShell locale={l} page="desktops" jsonLd={breadcrumbJsonLd(l, crumbs)}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} variant="light"/>
    <section className="section shell desktops-body" data-reveal>
      <p>{p.body}</p>
      <a className="text-link" href={`/${l}/${navigationPaths.products}`}>{p.back}</a>
    </section>
    <ContactSection locale={l} page="desktops" id="desktop-request" formId="desktop-form" defaultType="purchasing"/>
  </SiteShell>;
}
